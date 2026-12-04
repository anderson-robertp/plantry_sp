import { resolveIngredientLines } from "./resolve.js";
import { recipeIngredientInput } from "../validation/recipe.js";
import { describe, expect, it } from "@jest/globals";

const id = "a".repeat(24);
const ings = new Map([[id, { name: "Salt", baseUnitType: "mass" } as never]]);

describe("to taste lines", () => {
  it("resolve to zero without converting units", () => {
    const [line] = resolveIngredientLines([{ ingredientId: id, quantity: 0, unit: "piece", toTaste: true }], ings);
    expect(line).toMatchObject({ baseQuantity: 0, quantity: 0, toTaste: true });
  });
  it("still rejects an unknown ingredient", () => {
    expect(() =>
      resolveIngredientLines([{ ingredientId: "b".repeat(24), quantity: 0, unit: "piece", toTaste: true }], ings)
    ).toThrow(/Ingredient line 1: Unknown ingredient/);
  });
  it("normal lines are not to-taste", () => {
    const [line] = resolveIngredientLines([{ ingredientId: id, quantity: 5, unit: "g" }], ings);
    expect(line).toMatchObject({ baseQuantity: 5, toTaste: false });
  });
});

describe("recipeIngredientInput", () => {
  it("fills quantity and unit when toTaste and ignores any amount sent", () => {
    const r = recipeIngredientInput.parse({ ingredientId: id, toTaste: true, quantity: 9, unit: "cup" });
    expect(r).toMatchObject({ quantity: 0, unit: "piece", toTaste: true });
  });
  it("still requires an amount otherwise", () => {
    expect(recipeIngredientInput.safeParse({ ingredientId: id }).success).toBe(false);
  });
});
