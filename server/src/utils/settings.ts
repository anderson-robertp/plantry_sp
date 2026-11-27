export const UNIT_SYSTEM_CHOICES = ["us", "metric"] as const;
export type UnitSystemChoice = (typeof UNIT_SYSTEM_CHOICES)[number];

/** Whether dry ingredients are thought of by weight (grams, ounces) or by volume (cups, ml). */
export const MEASURE_CHOICES = ["weight", "volume"] as const;
export type MeasureChoice = (typeof MEASURE_CHOICES)[number];

/** Pantry rows read as what is on the shelf ("2 cans, one about 40% left") or as exact amounts. */
export const PANTRY_VIEW_CHOICES = ["packages", "exact"] as const;
export type PantryViewChoice = (typeof PANTRY_VIEW_CHOICES)[number];

/** One person's display preferences. */
export interface UserPreferences {
  unitSystem: UnitSystemChoice;
  measure: MeasureChoice;
  pantryView: PantryViewChoice;
}

/** Rough age groups, used only to suggest how much to cook. No names, ages or weights are stored. */
export const MAKEUP_GROUPS = ["adults", "teens", "kids", "toddlers"] as const;
export type MakeupGroup = (typeof MAKEUP_GROUPS)[number];
export type Makeup = Record<MakeupGroup, number>;

/** Cook just enough, a little extra, or enough for tomorrow's lunch. */
export const LEFTOVER_CHOICES = ["none", "some", "lunch"] as const;
export type LeftoverChoice = (typeof LEFTOVER_CHOICES)[number];

/** A household's shared settings. */
export interface HouseholdSettings {
  unitSystem: UnitSystemChoice;
  /** How many people usually eat together. null until someone says. */
  householdSize: number | null;
  /** The same people by age group; null if only a total was given. When set, it adds up to householdSize. */
  makeup: Makeup | null;
  leftovers: LeftoverChoice;
}

export const MIN_HOUSEHOLD_SIZE = 1;
export const MAX_HOUSEHOLD_SIZE = 30;

export const DEFAULT_PREFERENCES: UserPreferences = { unitSystem: "us", measure: "volume", pantryView: "packages" };
export const DEFAULT_HOUSEHOLD_SETTINGS: HouseholdSettings = {
  unitSystem: "us",
  householdSize: null,
  makeup: null,
  leftovers: "none",
};

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;

/** A stored preferences document (or nothing yet) with defaults filled in. Bad stored values fall back too. */
export function withPreferenceDefaults(
  stored: { unitSystem?: unknown; measure?: unknown; pantryView?: unknown } | null | undefined
): UserPreferences {
  return {
    pantryView: pick(stored?.pantryView, PANTRY_VIEW_CHOICES, DEFAULT_PREFERENCES.pantryView),
    unitSystem: pick(stored?.unitSystem, UNIT_SYSTEM_CHOICES, DEFAULT_PREFERENCES.unitSystem),
    measure: pick(stored?.measure, MEASURE_CHOICES, DEFAULT_PREFERENCES.measure),
  };
}

export const makeupTotal = (m: Makeup): number => MAKEUP_GROUPS.reduce((n, g) => n + m[g], 0);

/** A stored makeup, or null when it is missing or doesn't make sense (so it never disagrees with the total). */
function cleanMakeup(raw: unknown): Makeup | null {
  if (!raw || typeof raw !== "object") return null;
  const out = {} as Makeup;
  for (const g of MAKEUP_GROUPS) {
    const v = (raw as Record<string, unknown>)[g];
    if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v > MAX_HOUSEHOLD_SIZE) return null;
    out[g] = v;
  }
  const total = makeupTotal(out);
  return total >= MIN_HOUSEHOLD_SIZE && total <= MAX_HOUSEHOLD_SIZE ? out : null;
}

export function withHouseholdDefaults(
  stored: { unitSystem?: unknown; householdSize?: unknown; makeup?: unknown; leftovers?: unknown } | null | undefined
): HouseholdSettings {
  const size = stored?.householdSize;
  const makeup = cleanMakeup(stored?.makeup);
  const validSize =
    typeof size === "number" && Number.isInteger(size) && size >= MIN_HOUSEHOLD_SIZE && size <= MAX_HOUSEHOLD_SIZE ? size : null;
  return {
    unitSystem: pick(stored?.unitSystem, UNIT_SYSTEM_CHOICES, DEFAULT_HOUSEHOLD_SETTINGS.unitSystem),
    // the age groups are the truth when present
    householdSize: makeup ? makeupTotal(makeup) : validSize,
    makeup,
    leftovers: pick(stored?.leftovers, LEFTOVER_CHOICES, DEFAULT_HOUSEHOLD_SETTINGS.leftovers),
  };
}

/**
 * What to write for a settings change. Saving age groups also sets the total; saving only a total
 * drops the age groups, since they would no longer add up.
 */
export function householdUpdate(input: {
  unitSystem?: UnitSystemChoice | undefined;
  householdSize?: number | undefined;
  makeup?: Makeup | undefined;
  leftovers?: LeftoverChoice | undefined;
}): { $set: Record<string, unknown>; $unset?: Record<string, 1> } {
  const $set: Record<string, unknown> = {};
  if (input.unitSystem !== undefined) $set.unitSystem = input.unitSystem;
  if (input.leftovers !== undefined) $set.leftovers = input.leftovers;
  if (input.makeup !== undefined) {
    $set.makeup = input.makeup;
    $set.householdSize = makeupTotal(input.makeup);
    return { $set };
  }
  if (input.householdSize !== undefined) {
    $set.householdSize = input.householdSize;
    return { $set, $unset: { makeup: 1 } };
  }
  return { $set };
}

/**
 * Who may change what. Any member can say how many people eat (everyone knows that); the unit system
 * is the owner's call because it changes what everyone sees on the shared shopping list.
 */
export function ownerRequired(change: { unitSystem?: unknown }): boolean {
  return change.unitSystem !== undefined;
}
