import { z } from "zod";
import {
  LEFTOVER_CHOICES,
  MAX_HOUSEHOLD_SIZE,
  MEASURE_CHOICES,
  MIN_HOUSEHOLD_SIZE,
  PANTRY_VIEW_CHOICES,
  UNIT_SYSTEM_CHOICES,
  makeupTotal,
} from "../utils/settings.js";

const group = z.number().int().min(0).max(MAX_HOUSEHOLD_SIZE);
const makeupInput = z
  .object({ adults: group, teens: group, kids: group, toddlers: group })
  .refine((m) => makeupTotal(m) >= MIN_HOUSEHOLD_SIZE && makeupTotal(m) <= MAX_HOUSEHOLD_SIZE, {
    message: `Between ${MIN_HOUSEHOLD_SIZE} and ${MAX_HOUSEHOLD_SIZE} people in total`,
  });

/** PATCH /api/me/preferences: send only what changes. */
export const updatePreferencesInput = z
  .object({
    unitSystem: z.enum(UNIT_SYSTEM_CHOICES).optional(),
    measure: z.enum(MEASURE_CHOICES).optional(),
    pantryView: z.enum(PANTRY_VIEW_CHOICES).optional(),
  })
  .refine((o) => Object.values(o).some((v) => v !== undefined), { message: "Provide at least one setting" });

/** PATCH /api/households/:id/settings */
export const updateHouseholdSettingsInput = z
  .object({
    unitSystem: z.enum(UNIT_SYSTEM_CHOICES).optional(),
    householdSize: z.number().int().min(MIN_HOUSEHOLD_SIZE).max(MAX_HOUSEHOLD_SIZE).optional(),
    makeup: makeupInput.optional(),
    leftovers: z.enum(LEFTOVER_CHOICES).optional(),
  })
  .refine((o) => !(o.makeup !== undefined && o.householdSize !== undefined), {
    message: "Send either householdSize or makeup, not both",
  })
  .refine((o) => Object.values(o).some((v) => v !== undefined), { message: "Provide at least one setting" });

export type UpdatePreferencesInput = z.infer<typeof updatePreferencesInput>;
export type UpdateHouseholdSettingsInput = z.infer<typeof updateHouseholdSettingsInput>;
