import { describe, expect, it } from "@jest/globals";
import { updateHouseholdSettingsInput, updatePreferencesInput } from "./settings.js";

describe("updatePreferencesInput", () => {
  it("takes one or both settings", () => {
    expect(updatePreferencesInput.safeParse({ unitSystem: "metric" }).success).toBe(true);
    expect(updatePreferencesInput.safeParse({ measure: "weight" }).success).toBe(true);
    expect(updatePreferencesInput.safeParse({ unitSystem: "us", measure: "volume" }).success).toBe(true);
  });

  it("rejects an empty change and unknown values", () => {
    expect(updatePreferencesInput.safeParse({}).success).toBe(false);
    expect(updatePreferencesInput.safeParse({ unitSystem: "imperial" }).success).toBe(false);
    expect(updatePreferencesInput.safeParse({ measure: "mass" }).success).toBe(false);
    expect(updatePreferencesInput.safeParse({ pantryView: "exact" }).success).toBe(true);
    expect(updatePreferencesInput.safeParse({ pantryView: "tiles" }).success).toBe(false);
  });
});

describe("updateHouseholdSettingsInput", () => {
  it("takes a household size from 1 to 30", () => {
    expect(updateHouseholdSettingsInput.safeParse({ householdSize: 4 }).success).toBe(true);
    for (const bad of [0, 31, 2.5, "4", null]) expect(updateHouseholdSettingsInput.safeParse({ householdSize: bad }).success).toBe(false);
  });

  it("takes the unit system", () => {
    expect(updateHouseholdSettingsInput.safeParse({ unitSystem: "us" }).success).toBe(true);
    expect(updateHouseholdSettingsInput.safeParse({}).success).toBe(false);
    expect(updateHouseholdSettingsInput.safeParse({ unitSystem: "x" }).success).toBe(false);
  });
});

describe("age groups and leftovers", () => {
  const ok = { adults: 2, teens: 0, kids: 1, toddlers: 1 };
  it("accepts a makeup with 1 to 30 people and a leftovers choice", () => {
    expect(updateHouseholdSettingsInput.safeParse({ makeup: ok }).success).toBe(true);
    expect(updateHouseholdSettingsInput.safeParse({ leftovers: "lunch" }).success).toBe(true);
  });
  it("rejects empty, huge, partial or fractional makeups, bad leftovers, and both at once", () => {
    for (const bad of [{ adults: 0, teens: 0, kids: 0, toddlers: 0 }, { adults: 30, teens: 1, kids: 0, toddlers: 0 }, { adults: 1 }, { ...ok, kids: 1.5 }]) {
      expect(updateHouseholdSettingsInput.safeParse({ makeup: bad }).success).toBe(false);
    }
    expect(updateHouseholdSettingsInput.safeParse({ leftovers: "lots" }).success).toBe(false);
    expect(updateHouseholdSettingsInput.safeParse({ makeup: ok, householdSize: 4 }).success).toBe(false);
  });
});
