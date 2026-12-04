import { normalizeUnit, UNITS, type Unit, type UnitType } from "./units.js";

/** One line as written in the seed file. */
export interface SeedLine {
  name: string;
  quantity: number;
  unit: string;
  originalText: string;
  optional?: boolean;
  notes?: string;
  group?: string;
}

export interface SeedRecipe {
  name: string;
  description?: string;
  servings: number;
  steps: string[];
  ingredients: SeedLine[];
  tags: string[];
  prepTimeMinutes?: number;
  cookTimeMinutes?: number;
}

export interface IngredientSpec {
  name: string;
  baseUnitType: UnitType;
  gramsPerMl?: number;
  gramsPerPiece?: number;
  package?: { label: string; size: number; unit: Unit };
}

export interface PlannedLine {
  ingredient: string; // canonical ingredient name (a key of the plan's ingredients)
  toTaste: boolean;
  quantity?: number;
  unit?: Unit;
  optional: boolean;
  notes?: string;
  group?: string;
  originalText: string;
}

export interface PlannedRecipe {
  name: string;
  description?: string;
  servings: number;
  steps: string[];
  tags: string[];
  prepTimeMinutes?: number;
  cookTimeMinutes?: number;
  lines: PlannedLine[];
}

export interface SeedPlan {
  ingredients: IngredientSpec[];
  recipes: PlannedRecipe[];
  skipped: { name: string; reason: string }[];
  problems: string[];
}

/** Seed spellings that are the same ingredient. Keys are lower-case. */
export const NAME_MERGES: Record<string, string> = {
  "green onions": "green onion",
  eggs: "egg",
  "roma tomatoes": "roma tomato",
  "anaheim peppers": "anaheim pepper",
  "poblano peppers": "poblano pepper",
  "bell peppers": "bell pepper",
  onions: "onion",
  "white onion": "onion",
  "green bell pepper": "bell pepper",
  "diced tomatoes": "diced tomatoes",
  flour: "all-purpose flour",
  "rapid rise yeast": "yeast",
  "granulated sugar": "sugar",
  "unsalted butter": "butter",
};

/** Seed units that aren't in the app's unit list, and what they become. */
const UNIT_MAP: Record<string, { unit: Unit; factor?: number } | "to-taste"> = {
  each: { unit: "piece" },
  can: { unit: "piece" },
  packet: { unit: "piece" },
  bunch: { unit: "piece" },
  stick: { unit: "piece" },
  clove: { unit: "piece" },
  cube: { unit: "piece" },
  dash: { unit: "pinch" },
  "heaping spoonful": { unit: "tbsp" },
  pint: { unit: "cup", factor: 2 },
  "to taste": "to-taste",
  "as needed": "to-taste",
};

/** What one "can", "packet", "stick" and so on is for an ingredient sold that way. */
const PACKAGE_DEFAULTS: Record<string, { label: string; size: number; unit: Unit }> = {
  can: { label: "can", size: 15, unit: "oz" },
  packet: { label: "packet", size: 1, unit: "oz" },
};

/**
 * Hand-set facts for ingredients where the guesses below don't work. Weights are what 1 ml / 1 piece
 * of the ingredient weighs in grams. Anything missing here is worked out from how recipes use it.
 */
export const OVERRIDES: Record<string, Partial<IngredientSpec>> = {
  "bell pepper": { baseUnitType: "mass", gramsPerMl: 0.6, gramsPerPiece: 150 },
  onion: { baseUnitType: "mass", gramsPerMl: 0.68, gramsPerPiece: 150 },
  "green onion": { baseUnitType: "mass", gramsPerMl: 0.42, gramsPerPiece: 15 },
  garlic: { baseUnitType: "mass", gramsPerMl: 0.6, gramsPerPiece: 4 },
  butter: { baseUnitType: "volume", package: { label: "stick", size: 0.5, unit: "cup" } },
  cilantro: { baseUnitType: "volume", package: { label: "bunch", size: 1, unit: "cup" } },
  yeast: { baseUnitType: "volume", package: { label: "packet", size: 2.25, unit: "tsp" } },
  "chicken broth": { baseUnitType: "volume", gramsPerMl: 1 },
  "cooked chicken": { baseUnitType: "mass", gramsPerMl: 0.55 },
  "sour cream": { baseUnitType: "mass", gramsPerMl: 0.97 },
};

export const key = (raw: string): string => {
  const k = raw.trim().toLowerCase().replace(/\s+/g, " ");
  return NAME_MERGES[k] ?? k;
};

function resolveUnit(raw: string): { unit: Unit; factor: number; label: string | null } | "to-taste" | null {
  const k = raw.trim().toLowerCase();
  const mapped = UNIT_MAP[k];
  if (mapped === "to-taste") return "to-taste";
  if (mapped) return { unit: mapped.unit, factor: mapped.factor ?? 1, label: ["can", "packet", "bunch", "stick", "cube", "clove"].includes(k) ? k : null };
  const canonical = normalizeUnit(raw);
  return canonical ? { unit: canonical, factor: 1, label: null } : null;
}

export function planSeed(seed: readonly SeedRecipe[], overrides = OVERRIDES): SeedPlan {
  const problems: string[] = [];
  const skipped: SeedPlan["skipped"] = [];
  const recipes: PlannedRecipe[] = [];
  const types = new Map<string, Set<UnitType>>();
  const labels = new Map<string, Set<string>>();
  const display = new Map<string, string>();

  for (const r of seed) {
    if (r.ingredients.length === 0 || r.servings <= 0) {
      skipped.push({ name: r.name, reason: "no ingredients or servings in the source" });
      continue;
    }
    const lines: PlannedLine[] = [];
    r.ingredients.forEach((l, i) => {
      const ing = key(l.name);
      if (!display.has(ing)) display.set(ing, NAME_MERGES[l.name.trim().toLowerCase()] ?? l.name.trim());
      const u = resolveUnit(l.unit);
      const base = { ingredient: ing, optional: Boolean(l.optional), originalText: l.originalText, ...(l.notes ? { notes: l.notes } : {}), ...(l.group ? { group: l.group } : {}) };
      if (u === null) {
        problems.push(`${r.name} line ${i + 1} (${l.name}): unknown unit "${l.unit}"`);
        return;
      }
      if (u === "to-taste" || !(l.quantity > 0)) {
        lines.push({ ...base, toTaste: true });
        return;
      }
      const t = UNITS[u.unit].type;
      (types.get(ing) ?? types.set(ing, new Set()).get(ing)!).add(t);
      if (u.label) (labels.get(ing) ?? labels.set(ing, new Set()).get(ing)!).add(u.label);
      lines.push({ ...base, toTaste: false, quantity: Math.round(l.quantity * u.factor * 1e4) / 1e4, unit: u.unit });
    });
    recipes.push({
      name: r.name,
      ...(r.description ? { description: r.description } : {}),
      servings: r.servings,
      steps: r.steps.length > 0 ? r.steps : ["The original instructions were not provided."],
      // the catalog's tag filter lower-cases what it is given, so tags are stored lower-case
      tags: [...new Set(r.tags.map((t) => t.trim().toLowerCase()).filter(Boolean))],
      ...(r.prepTimeMinutes ? { prepTimeMinutes: r.prepTimeMinutes } : {}),
      ...(r.cookTimeMinutes ? { cookTimeMinutes: r.cookTimeMinutes } : {}),
      lines,
    });
  }

  // every ingredient that appears, including ones only ever "to taste"
  const used = new Set<string>(recipes.flatMap((r) => r.lines.map((l) => l.ingredient)));
  const specs: IngredientSpec[] = [];
  for (const ing of [...used].sort()) {
    const o = overrides[ing] ?? {};
    const t = types.get(ing) ?? new Set<UnitType>();
    const hasMass = t.has("mass");
    const hasVol = t.has("volume");
    const hasCount = t.has("count");
    const baseUnitType: UnitType = o.baseUnitType ?? (hasMass ? "mass" : hasVol ? "volume" : hasCount ? "count" : "mass");
    const shown = display.get(ing) ?? ing;
    const spec: IngredientSpec = { name: shown.charAt(0).toUpperCase() + shown.slice(1), baseUnitType };
    if (o.gramsPerMl) spec.gramsPerMl = o.gramsPerMl;
    if (o.gramsPerPiece) spec.gramsPerPiece = o.gramsPerPiece;
    if (o.package) spec.package = o.package;

    // a "can" or "packet" of something weighed or measured: one package stands for one piece
    if (baseUnitType !== "count" && hasCount && !spec.gramsPerPiece && !spec.package) {
      const label = [...(labels.get(ing) ?? [])].find((l) => PACKAGE_DEFAULTS[l]);
      const def = label ? PACKAGE_DEFAULTS[label] : undefined;
      if (def && UNITS[def.unit].type === baseUnitType) spec.package = def;
    }
    if (baseUnitType !== "count" && hasCount && !spec.gramsPerPiece && !spec.package) {
      problems.push(`${spec.name}: used by the piece but has no piece weight or package (add an override)`);
    }
    if (baseUnitType === "mass" && hasVol && !spec.gramsPerMl) {
      problems.push(`${spec.name}: used by weight and by volume but has no gramsPerMl (add an override)`);
    }
    if (baseUnitType === "volume" && hasMass && !spec.gramsPerMl) {
      problems.push(`${spec.name}: used by weight and by volume but has no gramsPerMl (add an override)`);
    }
    if (baseUnitType === "count" && (hasMass || hasVol)) {
      problems.push(`${spec.name}: counted by the piece but also measured (add an override with a piece weight)`);
    }
    specs.push(spec);
  }

  return { ingredients: specs, recipes, skipped, problems };
}
