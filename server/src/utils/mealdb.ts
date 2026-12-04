// src/utils/mealdb.ts
// Turns TheMealDB's JSON into the small shapes Plantry uses. Pure: no network in here.

export const MEALDB_SITE = "https://www.themealdb.com";

export interface OnlineResult {
  provider: "themealdb";
  externalId: string;
  title: string;
  category?: string | undefined;
  area?: string | undefined;
  /** Small picture, shown live from TheMealDB (never saved). */
  thumbnail?: string | undefined;
  pageUrl: string;
}

export interface OnlineDetail extends OnlineResult {
  instructions: string;
  ingredients: { name: string; measure: string }[];
  /** Where TheMealDB says the recipe originally came from, if it does. */
  originalUrl?: string | undefined;
}

type Raw = Record<string, unknown>;

const text = (v: unknown): string | undefined => {
  if (typeof v !== "string") return undefined;
  const t = v.trim();
  return t === "" ? undefined : t;
};

/** Only http(s) links are ever passed on. */
const safeUrl = (v: unknown): string | undefined => {
  const t = text(v);
  return t && /^https?:\/\//i.test(t) ? t : undefined;
};

export const pageUrlFor = (id: string): string => `${MEALDB_SITE}/meal/${encodeURIComponent(id)}`;

export function toResult(raw: Raw): OnlineResult | null {
  const id = text(raw.idMeal);
  const title = text(raw.strMeal);
  if (!id || !title || !/^\d{1,10}$/.test(id)) return null;
  return {
    provider: "themealdb",
    externalId: id,
    title,
    category: text(raw.strCategory),
    area: text(raw.strArea),
    thumbnail: safeUrl(raw.strMealThumb),
    pageUrl: pageUrlFor(id),
  };
}

export function toDetail(raw: Raw): OnlineDetail | null {
  const base = toResult(raw);
  if (!base) return null;
  const ingredients: OnlineDetail["ingredients"] = [];
  for (let i = 1; i <= 20; i++) {
    const name = text(raw[`strIngredient${i}`]);
    if (name) ingredients.push({ name, measure: text(raw[`strMeasure${i}`]) ?? "" });
  }
  return { ...base, instructions: text(raw.strInstructions) ?? "", ingredients, originalUrl: safeUrl(raw.strSource) };
}

/** The meals list from a search or lookup answer; anything unexpected gives an empty list. */
export function mealsOf(json: unknown): Raw[] {
  const meals = (json as { meals?: unknown } | null)?.meals;
  return Array.isArray(meals) ? meals.filter((m): m is Raw => typeof m === "object" && m !== null) : [];
}
