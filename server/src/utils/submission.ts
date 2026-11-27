// src/utils/submission.ts
// Pure rules for "suggest this recipe for the shared catalog". No database in here.

export const SUBMISSION_STATUSES = ["submitted", "approved", "rejected"] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export interface SnapshotLine {
  ingredientId: string;
  quantity: number;
  unit: string;
  toTaste?: boolean | undefined;
  optional?: boolean | undefined;
  notes?: string | undefined;
  group?: string | undefined;
}

/** A frozen copy of the recipe as it was when submitted, so later edits don't change what the admin reviews. */
export interface RecipeSnapshot {
  name: string;
  description?: string | undefined;
  servings: number;
  steps: string[];
  tags: string[];
  prepTimeMinutes?: number | undefined;
  cookTimeMinutes?: number | undefined;
  ingredients: SnapshotLine[];
}

interface RecipeLike {
  name: string;
  description?: string | null | undefined;
  servings: number;
  steps?: readonly string[] | undefined;
  tags?: readonly string[] | undefined;
  prepTimeMinutes?: number | null | undefined;
  cookTimeMinutes?: number | null | undefined;
  sourceUrl?: string | null | undefined;
  sourceRecipeId?: unknown;
  ingredients: readonly {
    ingredientId: unknown;
    quantity: number;
    unit: string;
    toTaste?: boolean | undefined;
    optional?: boolean | undefined;
    notes?: string | null | undefined;
    group?: string | null | undefined;
  }[];
}

export type Eligibility = { ok: true } | { ok: false; code: string; message: string };

/** Only recipes the household wrote themselves can be suggested. */
export function checkSubmittable(r: RecipeLike): Eligibility {
  if (r.sourceUrl && r.sourceUrl.trim() !== "") {
    return {
      ok: false,
      code: "imported_recipe",
      message: "Recipes imported from a web page can't be suggested, because they belong to the site they came from. Write it in your own words first, or remove the web address.",
    };
  }
  if (r.sourceRecipeId) {
    return { ok: false, code: "already_shared", message: "This recipe came from the shared catalog already." };
  }
  if (r.ingredients.length === 0) return { ok: false, code: "no_ingredients", message: "Add at least one ingredient first." };
  if (!r.steps || r.steps.filter((s) => s.trim() !== "").length === 0) {
    return { ok: false, code: "no_steps", message: "Add the steps first. A shared recipe needs instructions." };
  }
  return { ok: true };
}

const clean = <T extends string | null | undefined>(s: T): string | undefined => {
  const t = typeof s === "string" ? s.trim() : "";
  return t === "" ? undefined : t;
};

/** What the admin reviews. Leaves out the raw import text, the image link and who submitted it. */
export function snapshotFromRecipe(r: RecipeLike): RecipeSnapshot {
  return {
    name: r.name.trim(),
    description: clean(r.description),
    servings: r.servings,
    steps: (r.steps ?? []).map((s) => s.trim()).filter(Boolean),
    tags: [...new Set((r.tags ?? []).map((t) => t.trim()).filter(Boolean))],
    prepTimeMinutes: r.prepTimeMinutes ?? undefined,
    cookTimeMinutes: r.cookTimeMinutes ?? undefined,
    ingredients: r.ingredients.map((l) => ({
      ingredientId: String(l.ingredientId),
      quantity: l.quantity,
      unit: l.unit,
      ...(l.toTaste ? { toTaste: true } : {}),
      ...(l.optional ? { optional: true } : {}),
      ...(clean(l.notes) ? { notes: clean(l.notes) } : {}),
      ...(clean(l.group) ? { group: clean(l.group) } : {}),
    })),
  };
}

export interface ApprovalPlan {
  /** Lines ready to become a shared recipe. */
  lines: SnapshotLine[];
  /** Lines still pointing at a household's own ingredient. The admin has to map or drop each. */
  needsMapping: { index: number; ingredientId: string }[];
}

/**
 * Apply the admin's choices: drop some lines, point others at shared ingredients.
 * `sharedIds` are the ids of every shared ingredient involved (originals and mapping targets).
 */
export function planApproval(
  snapshot: Pick<RecipeSnapshot, "ingredients">,
  mappings: Readonly<Record<string, string>>,
  dropped: ReadonlySet<number>,
  sharedIds: ReadonlySet<string>
): ApprovalPlan {
  const lines: SnapshotLine[] = [];
  const needsMapping: ApprovalPlan["needsMapping"] = [];
  snapshot.ingredients.forEach((line, index) => {
    if (dropped.has(index)) return;
    const target = mappings[line.ingredientId] ?? line.ingredientId;
    if (!sharedIds.has(target)) {
      needsMapping.push({ index, ingredientId: line.ingredientId });
      return;
    }
    lines.push({ ...line, ingredientId: target });
  });
  return { lines, needsMapping };
}
