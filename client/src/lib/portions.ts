import { fractionText } from "./convert";

export const GROUPS = [
  { key: "adults", label: "Adults", hint: "19 and up", weight: 1 },
  { key: "teens", label: "Teens", hint: "13 to 18", weight: 1.25 },
  { key: "kids", label: "Kids", hint: "4 to 12", weight: 0.6 },
  { key: "toddlers", label: "Little ones", hint: "under 4", weight: 0.35 },
] as const;

export type GroupKey = (typeof GROUPS)[number]["key"];
export type Makeup = Record<GroupKey, number>;
export type Leftovers = "none" | "some" | "lunch";

export const LEFTOVER_OPTIONS: { value: Leftovers; label: string; hint: string; factor: number }[] = [
  { value: "none", label: "Just enough", hint: "cook for the meal only", factor: 1 },
  { value: "some", label: "A little extra", hint: "about a quarter more", factor: 1.25 },
  { value: "lunch", label: "Lunch tomorrow", hint: "about half again", factor: 1.5 },
];

export const EMPTY_MAKEUP: Makeup = { adults: 0, teens: 0, kids: 0, toddlers: 0 };

export const makeupTotal = (m: Makeup): number => GROUPS.reduce((n, g) => n + m[g.key], 0);

/** How many adult-sized portions the household eats. Rough by design. */
export function adultPortions(m: Makeup): number {
  return GROUPS.reduce((n, g) => n + m[g.key] * g.weight, 0);
}

export interface PortionSuggestion {
  /** Whole servings to plan. */
  servings: number;
  /** One line telling where the number came from. */
  explain: string;
}

/**
 * Suggested servings for one meal, from who is eating and how much extra to cook. Without age
 * groups it falls back to the plain head count. Returns null if nobody is set up yet.
 */
export function suggestPortions(
  makeup: Makeup | null | undefined,
  householdSize: number | null | undefined,
  leftovers: Leftovers = "none"
): PortionSuggestion | null {
  const extra = LEFTOVER_OPTIONS.find((o) => o.value === leftovers) ?? LEFTOVER_OPTIONS[0]!;
  if (makeup && makeupTotal(makeup) > 0) {
    const portions = adultPortions(makeup);
    // tiny epsilon so 4.0000000001 does not round up to 5
    const servings = Math.max(1, Math.ceil(portions * extra.factor - 1e-9));
    const base = `${fractionText(Math.round(portions * 100) / 100)} adult portion${portions === 1 ? "" : "s"}`;
    return { servings, explain: extra.factor === 1 ? base : `${base}, ${extra.hint}` };
  }
  if (householdSize && householdSize > 0) {
    const servings = Math.max(1, Math.ceil(householdSize * extra.factor - 1e-9));
    return { servings, explain: extra.factor === 1 ? `Household of ${householdSize}` : `Household of ${householdSize}, ${extra.hint}` };
  }
  return null;
}
