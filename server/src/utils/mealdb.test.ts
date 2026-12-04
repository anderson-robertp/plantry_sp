import { describe, expect, it } from "@jest/globals";
import { mealsOf, pageUrlFor, toDetail, toResult } from "./mealdb.js";

const meal = {
  idMeal: "52772", strMeal: " Teriyaki Chicken Casserole ", strCategory: "Chicken", strArea: "Japanese",
  strMealThumb: "https://www.themealdb.com/images/media/meals/x.jpg", strInstructions: "Mix. Bake.",
  strSource: "https://example.com/recipe", strIngredient1: "soy sauce", strMeasure1: "3/4 cup",
  strIngredient2: "water", strMeasure2: " ", strIngredient3: "", strMeasure3: "", strIngredient4: null,
};

describe("mealdb mapping", () => {
  it("maps a search result", () => {
    expect(toResult(meal)).toEqual({
      provider: "themealdb", externalId: "52772", title: "Teriyaki Chicken Casserole", category: "Chicken",
      area: "Japanese", thumbnail: "https://www.themealdb.com/images/media/meals/x.jpg", pageUrl: "https://www.themealdb.com/meal/52772",
    });
  });
  it("maps the detail, skipping blank ingredients", () => {
    const d = toDetail(meal);
    expect(d?.ingredients).toEqual([{ name: "soy sauce", measure: "3/4 cup" }, { name: "water", measure: "" }]);
    expect(d?.instructions).toBe("Mix. Bake.");
    expect(d?.originalUrl).toBe("https://example.com/recipe");
  });
  it("refuses odd ids and non-http links", () => {
    expect(toResult({ ...meal, idMeal: "../x" })).toBeNull();
    expect(toResult({ ...meal, strMeal: "" })).toBeNull();
    expect(toResult({ ...meal, strMealThumb: "javascript:alert(1)" })?.thumbnail).toBeUndefined();
    expect(toDetail({ ...meal, strSource: "ftp://x" })?.originalUrl).toBeUndefined();
  });
  it("handles an empty or odd answer", () => {
    expect(mealsOf({ meals: null })).toEqual([]);
    expect(mealsOf(null)).toEqual([]);
    expect(mealsOf({ meals: [meal, 3, null] })).toHaveLength(1);
    expect(pageUrlFor("5")).toBe("https://www.themealdb.com/meal/5");
  });
});
