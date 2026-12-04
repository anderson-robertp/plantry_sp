import { describe, expect, it } from "@jest/globals";
import { toBaseQuantity } from "./units.js";
import { key, planSeed, type SeedRecipe } from "./seedPlan.js";
import { recipeSeedData } from "../seed/recipeSeedData.js";

describe("seed plan", () => {
  const plan = planSeed(recipeSeedData as SeedRecipe[]);

  it("has no unresolved problems and skips only the empty recipe", () => {
    expect(plan.problems).toEqual([]);
    expect(plan.skipped.map((s) => s.name)).toEqual(["Tomato Gravy"]);
    expect(plan.recipes.length).toBe(33);
  });

  it("every line converts to a finite base quantity with its ingredient", () => {
    const by = new Map(plan.ingredients.map((i) => [key(i.name), i]));
    let lines = 0;
    for (const r of plan.recipes) {
      expect(r.steps.length > 0).toBe(true);
      for (const l of r.lines) {
        const ing = by.get(l.ingredient);
        expect(ing === undefined).toBe(false);
        if (l.toTaste) continue;
        const q = toBaseQuantity(l.quantity!, l.unit!, ing!);
        expect(Number.isFinite(q) && q > 0).toBe(true);
        lines++;
      }
    }
    expect(lines > 200).toBe(true);
  });

  it("maps odd units sensibly", () => {
    const get = (recipe: string, ing: string) => plan.recipes.find((r) => r.name === recipe)!.lines.find((l) => l.ingredient === key(ing))!;
    expect(get("Mom's Cheese Fondue", "Apple juice").toTaste).toBe(true);
    expect(get("Mom's Cheese Fondue", "Hot sauce").unit).toBe("pinch");
    expect(get("Potatoes Au Gratin", "Sour cream")).toMatchObject({ quantity: 2, unit: "cup" });
    expect(get("Terry's Texas Pinto Beans", "Water").toTaste).toBe(true);
    expect(get("Robert's Chili - Original Recipe", "Garlic").unit).toBe("tbsp");
  });

  it("lower-cases tags so the catalog tag filter matches", () => {
    for (const r of plan.recipes) for (const t of r.tags) expect(t).toBe(t.toLowerCase());
    expect(plan.recipes[0]!.tags).toEqual(["breakfast", "pasta, rice, and grains"]);
  });

  it("merges spellings of one ingredient", () => {
    const names = plan.ingredients.map((i) => i.name.toLowerCase());
    expect(names.includes("green onions")).toBe(false);
    expect(names.filter((n) => n === "green onion").length).toBe(1);
  });
});
