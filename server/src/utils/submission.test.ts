import { describe, expect, it } from "@jest/globals";
import { checkSubmittable, planApproval, snapshotFromRecipe } from "./submission.js";

const recipe = (o: Record<string, unknown> = {}) => ({
  name: " Soup ", servings: 4, steps: ["Boil.", " "], tags: ["dinner", "dinner"],
  ingredients: [{ ingredientId: "a", quantity: 2, unit: "cup", notes: " diced ", originalText: "2 cups x" }], ...o,
}) as never;

describe("checkSubmittable", () => {
  it("accepts a plain household recipe", () => expect(checkSubmittable(recipe()).ok).toBe(true));
  it("refuses imported, already-shared, empty and step-less recipes", () => {
    const code = (o: Record<string, unknown>) => { const r = checkSubmittable(recipe(o)); return r.ok ? "ok" : r.code; };
    expect(code({ sourceUrl: "https://x.com/r" })).toBe("imported_recipe");
    expect(code({ sourceRecipeId: "g1" })).toBe("already_shared");
    expect(code({ ingredients: [] })).toBe("no_ingredients");
    expect(code({ steps: [" "] })).toBe("no_steps");
    expect(code({ sourceUrl: "  " })).toBe("ok");
  });
});

describe("snapshotFromRecipe", () => {
  it("tidies text, drops blank steps and duplicate tags, and keeps no raw import text", () => {
    const s = snapshotFromRecipe(recipe());
    expect(s.name).toBe("Soup");
    expect(s.steps).toEqual(["Boil."]);
    expect(s.tags).toEqual(["dinner"]);
    expect(s.ingredients[0]).toEqual({ ingredientId: "a", quantity: 2, unit: "cup", notes: "diced" });
  });
  it("keeps to-taste and optional flags", () => {
    const s = snapshotFromRecipe(recipe({ ingredients: [{ ingredientId: "a", quantity: 0, unit: "piece", toTaste: true, optional: true }] }));
    expect(s.ingredients[0]).toMatchObject({ toTaste: true, optional: true });
  });
});

describe("planApproval", () => {
  const snap = { ingredients: [
    { ingredientId: "shared1", quantity: 1, unit: "cup" },
    { ingredientId: "mine", quantity: 2, unit: "g" },
    { ingredientId: "mine2", quantity: 3, unit: "g" },
  ] };
  it("passes shared lines through and flags household-only ones", () => {
    const p = planApproval(snap, {}, new Set(), new Set(["shared1"]));
    expect(p.lines.map((l) => l.ingredientId)).toEqual(["shared1"]);
    expect(p.needsMapping).toEqual([{ index: 1, ingredientId: "mine" }, { index: 2, ingredientId: "mine2" }]);
  });
  it("maps a household ingredient to a shared one", () => {
    const p = planApproval(snap, { mine: "s2" }, new Set([2]), new Set(["shared1", "s2"]));
    expect(p.lines.map((l) => l.ingredientId)).toEqual(["shared1", "s2"]);
    expect(p.needsMapping).toEqual([]);
  });
  it("a mapping to something that is not shared does not count", () => {
    expect(planApproval(snap, { mine: "other-custom" }, new Set([2]), new Set(["shared1"])).needsMapping).toEqual([{ index: 1, ingredientId: "mine" }]);
  });
});
