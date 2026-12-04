import { Recipe } from "../models/recipe.js";
import { AppError, NotFoundError } from "../utils/errors.js";
import { MEALDB_SITE, mealsOf, toDetail, toResult, type OnlineDetail, type OnlineResult } from "../utils/mealdb.js";

const API = `${MEALDB_SITE}/api/json/v1`;
const PLACEHOLDER_STEP = "This recipe is kept online. Open it to see the full method.";

/** TheMealDB's free test key is "1"; set THEMEALDB_KEY once you have your own. */
const key = () => encodeURIComponent(process.env.THEMEALDB_KEY?.trim() || "1");

// a minute of memory, so opening the same recipe twice doesn't spend two requests
const cache = new Map<string, { at: number; value: unknown }>();
const TTL_MS = 60_000;

async function getJson(path: string): Promise<unknown> {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    // fixed host and a path we built ourselves: nothing from the request picks where this goes
    const res = await fetch(`${API}/${key()}/${path}`, { signal: controller.signal, headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const value: unknown = await res.json();
    if (cache.size > 200) cache.clear();
    cache.set(path, { at: Date.now(), value });
    return value;
  } catch {
    throw new AppError("The online recipe site isn't answering right now. Try again in a moment.", 502, "online_unavailable");
  } finally {
    clearTimeout(timer);
  }
}

export async function searchOnline(query: string): Promise<{ results: OnlineResult[] }> {
  const json = await getJson(`search.php?s=${encodeURIComponent(query)}`);
  const results = mealsOf(json).map(toResult).filter((r): r is OnlineResult => r !== null);
  return { results: results.slice(0, 25) };
}

export async function getOnlineDetail(externalId: string): Promise<OnlineDetail> {
  const json = await getJson(`lookup.php?i=${encodeURIComponent(externalId)}`);
  const detail = mealsOf(json).map(toDetail).find((d): d is OnlineDetail => d !== null);
  if (!detail) throw new NotFoundError("That recipe wasn't found online");
  return detail;
}

/**
 * Save a pointer to an online recipe as a recipe in the household, so it can go on a meal plan.
 * Only a link, the id and the name are kept; the method and ingredients are read live each time.
 */
export async function createPlaceholder(householdId: string, input: { externalId: string; name?: string | undefined }) {
  const existing = await Recipe.findOne({
    householdId,
    "external.provider": "themealdb",
    "external.externalId": input.externalId,
  });
  if (existing) return { recipe: existing, created: false };

  const detail = await getOnlineDetail(input.externalId); // also proves the id is real
  const recipe = await Recipe.create({
    householdId,
    name: input.name?.trim() || detail.title,
    servings: 1,
    steps: [PLACEHOLDER_STEP],
    ingredients: [],
    tags: ["online"],
    sourceUrl: detail.pageUrl,
    external: { provider: "themealdb", externalId: detail.externalId },
  });
  return { recipe, created: true };
}

/** The live recipe behind a placeholder. */
export async function getPlaceholderDetail(householdId: string, recipeId: string) {
  const recipe = await Recipe.findOne({ _id: recipeId, householdId, "external.provider": "themealdb" })
    .select("external")
    .lean();
  const externalId = recipe?.external?.externalId;
  if (!externalId) throw new NotFoundError("This isn't an online recipe");
  return getOnlineDetail(externalId);
}
