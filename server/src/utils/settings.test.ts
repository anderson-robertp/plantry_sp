import { describe, expect, it } from "@jest/globals";
import { DEFAULT_PREFERENCES, householdUpdate, ownerRequired, withHouseholdDefaults, withPreferenceDefaults } from "./settings.js";

describe("withPreferenceDefaults", () => {
  it("fills in everything for someone who has never saved", () => {
    expect(withPreferenceDefaults(null)).toEqual(DEFAULT_PREFERENCES);
    expect(withPreferenceDefaults(undefined)).toEqual(DEFAULT_PREFERENCES);
    expect(withPreferenceDefaults({})).toEqual(DEFAULT_PREFERENCES);
  });

  it("keeps what was saved and fills in the rest", () => {
    expect(withPreferenceDefaults({ unitSystem: "metric" })).toEqual({ unitSystem: "metric", measure: "volume", pantryView: "packages" });
    expect(withPreferenceDefaults({ measure: "weight" })).toEqual({ unitSystem: "us", measure: "weight", pantryView: "packages" });
  });

  it("remembers the pantry view and ignores a bad one", () => {
    expect(withPreferenceDefaults({ pantryView: "exact" }).pantryView).toBe("exact");
    expect(withPreferenceDefaults({ pantryView: "tiles" }).pantryView).toBe("packages");
  });

  it("ignores values it doesn't know", () => {
    expect(withPreferenceDefaults({ unitSystem: "imperial", measure: 3 })).toEqual(DEFAULT_PREFERENCES);
  });
});

describe("withHouseholdDefaults", () => {
  it("defaults to US and accepts metric", () => {
    expect(withHouseholdDefaults(null)).toEqual({ unitSystem: "us", householdSize: null, makeup: null, leftovers: "none" });
    expect(withHouseholdDefaults({ unitSystem: "metric" })).toEqual({ unitSystem: "metric", householdSize: null, makeup: null, leftovers: "none" });
    expect(withHouseholdDefaults({ unitSystem: "x" })).toEqual({ unitSystem: "us", householdSize: null, makeup: null, leftovers: "none" });
  });

  it("keeps a sensible household size and drops the rest", () => {
    expect(withHouseholdDefaults({ householdSize: 4 }).householdSize).toBe(4);
    for (const bad of [0, 31, 2.5, "4", -1, NaN]) expect(withHouseholdDefaults({ householdSize: bad }).householdSize).toBeNull();
  });
});

describe("ownerRequired", () => {
  it("only the unit system needs the owner", () => {
    expect(ownerRequired({ unitSystem: "metric" })).toBe(true);
    expect(ownerRequired({ unitSystem: "metric", householdSize: 3 } as never)).toBe(true);
    expect(ownerRequired({})).toBe(false);
    expect(ownerRequired({ householdSize: 3 } as never)).toBe(false);
  });
});

describe("household age groups", () => {
  const m = { adults: 2, teens: 1, kids: 1, toddlers: 0 };
  it("the groups decide the total", () => {
    const h = withHouseholdDefaults({ householdSize: 9, makeup: m, leftovers: "lunch" });
    expect(h).toMatchObject({ householdSize: 4, makeup: m, leftovers: "lunch" });
  });
  it("ignores a makeup that does not make sense", () => {
    for (const bad of [{ adults: -1, teens: 0, kids: 0, toddlers: 0 }, { adults: 0, teens: 0, kids: 0, toddlers: 0 }, { adults: 1 }, "x"]) {
      expect(withHouseholdDefaults({ householdSize: 3, makeup: bad }).makeup).toBeNull();
    }
    expect(withHouseholdDefaults({ leftovers: "all" }).leftovers).toBe("none");
  });
  it("householdUpdate keeps total and groups in step", () => {
    expect(householdUpdate({ makeup: m })).toEqual({ $set: { makeup: m, householdSize: 4 } });
    expect(householdUpdate({ householdSize: 5 })).toEqual({ $set: { householdSize: 5 }, $unset: { makeup: 1 } });
    expect(householdUpdate({ leftovers: "some" })).toEqual({ $set: { leftovers: "some" } });
  });
});
