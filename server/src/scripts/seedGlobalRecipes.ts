/**
 * Adds the recipes in src/seed/recipeSeedData.ts to the shared (global) recipe catalog.
 *
 *   npx tsx src/scripts/seedGlobalRecipes.ts --dry-run   # report only, touches nothing
 *   npx tsx src/scripts/seedGlobalRecipes.ts             # write to the database in MONGODB_URI
 *
 * Safe to run twice: ingredients and recipes that already exist (by name) are left alone.
 * Needs the same .env as the server.
 */
import mongoose from "mongoose";
import { Ingredient } from "../models/ingredient.js";
import { adminCreateIngredient } from "../services/adminIngredient.js";
import { normalizeName } from "../utils/text.js";
import { toBaseQuantity, type ConvertibleIngredient, type Unit } from "../utils/units.js";
import { planSeed, key, type IngredientSpec, type PlannedLine } from "../utils/seedPlan.js";
import { recipeSeedData } from "../seed/recipeSeedData.js";

const DRY = process.argv.includes("--dry-run");

async function loadGlobalRecipeModel(): Promise<mongoose.Model<any>> {
  // the model file's name isn't fixed in every checkout, so try the likely ones
  for (const path of ["../models/globalRecipe.js", "../models/globalRecipeModel.js", "../models/globalrecipe.js"]) {
    try {
      const mod = await import(path);
      if (mod.GlobalRecipe) return mod.GlobalRecipe as mongoose.Model<any>;
    } catch {
      /* try the next */
    }
  }
  throw new Error("Couldn't find the GlobalRecipe model. Edit loadGlobalRecipeModel() in this script to import it.");
}

const defaultUnitFor = (t: IngredientSpec["baseUnitType"]): Unit => (t === "mass" ? "g" : t === "volume" ? "ml" : "piece");

async function main() {
  try {
    process.loadEnvFile?.();
  } catch {
    /* no .env file; rely on the real environment */
  }

  const plan = planSeed(recipeSeedData);
  console.log(`Seed file: ${plan.recipes.length} recipes, ${plan.ingredients.length} ingredients.`);
  for (const s of plan.skipped) console.log(`Skipping "${s.name}": ${s.reason}`);
  if (plan.problems.length > 0) {
    console.error("Fix these first:\n - " + plan.problems.join("\n - "));
    process.exit(1);
  }

  const uri = process.env.MONGODB_URI ?? process.env.MONGO_URI ?? process.env.DATABASE_URL;
  if (DRY) {
    console.log("Dry run: nothing written. Ingredients that would be needed:");
    console.log(plan.ingredients.map((i) => `  ${i.name} (${i.baseUnitType})`).join("\n"));
    return;
  }
  if (!uri) throw new Error("Set MONGODB_URI (or MONGO_URI / DATABASE_URL).");
  await mongoose.connect(uri);
  const GlobalRecipe = await loadGlobalRecipeModel();

  // 1. ingredients: reuse a shared one with the same name or alias, otherwise create it
  const byKey = new Map<string, { _id: unknown; conv: ConvertibleIngredient; unitType: string }>();
  let made = 0;
  let reused = 0;
  for (const spec of plan.ingredients) {
    const norm = normalizeName(spec.name);
    const existing = await Ingredient.findOne({ householdId: null, $or: [{ normalizedName: norm }, { aliases: norm }] });
    const doc = existing ?? (await adminCreateIngredient(spec as never));
    existing ? reused++ : made++;
    byKey.set(key(spec.name), { _id: doc._id, conv: doc.toObject() as ConvertibleIngredient, unitType: doc.baseUnitType });
  }
  console.log(`Ingredients: ${made} created, ${reused} already in the catalog.`);

  // 2. recipes
  let added = 0;
  let present = 0;
  const failures: string[] = [];
  for (const r of plan.recipes) {
    if (await GlobalRecipe.exists({ name: r.name })) {
      // already loaded: just make sure its tags are the lower-case ones the tag filter matches
      await GlobalRecipe.updateOne({ name: r.name }, { $set: { tags: r.tags } });
      present++;
      continue;
    }
    try {
      const ingredients = r.lines.map((l: PlannedLine) => {
        const ing = byKey.get(l.ingredient);
        if (!ing) throw new Error(`no ingredient for "${l.ingredient}"`);
        const type = ing.unitType as IngredientSpec["baseUnitType"];
        const common = {
          ingredientId: ing._id,
          optional: l.optional,
          originalText: l.originalText,
          ...(l.notes ? { notes: l.notes } : {}),
          ...(l.group ? { group: l.group } : {}),
        };
        if (l.toTaste) return { ...common, toTaste: true, quantity: 0, unit: defaultUnitFor(type), baseQuantity: 0 };
        return { ...common, toTaste: false, quantity: l.quantity, unit: l.unit, baseQuantity: toBaseQuantity(l.quantity!, l.unit!, ing.conv) };
      });
      await GlobalRecipe.create({
        name: r.name,
        ...(r.description ? { description: r.description } : {}),
        servings: r.servings,
        steps: r.steps,
        tags: r.tags,
        ...(r.prepTimeMinutes ? { prepTimeMinutes: r.prepTimeMinutes } : {}),
        ...(r.cookTimeMinutes ? { cookTimeMinutes: r.cookTimeMinutes } : {}),
        ingredients,
      });
      added++;
    } catch (e) {
      failures.push(`${r.name}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  console.log(`Recipes: ${added} added, ${present} already there.`);
  if (failures.length > 0) console.error("Failed:\n - " + failures.join("\n - "));
  await mongoose.disconnect();
  if (failures.length > 0) process.exit(1);
}

main().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
