import { z } from "zod";
import { objectIdSchema } from "./common.js";

export const householdParams = z.object({ householdId: objectIdSchema });
export const recipeParams = z.object({ householdId: objectIdSchema, recipeId: objectIdSchema });

export const searchQuery = z.object({ q: z.string().trim().min(2).max(80) });

export const placeholderInput = z.object({
  provider: z.literal("themealdb"),
  externalId: z.string().regex(/^\d{1,10}$/, "Not a valid recipe id"),
  name: z.string().trim().min(1).max(200).optional(),
});
