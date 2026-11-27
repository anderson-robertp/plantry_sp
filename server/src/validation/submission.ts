import { z } from "zod";
import { objectIdSchema } from "./common.js";
import { SUBMISSION_STATUSES } from "../utils/submission.js";

export const submitParams = z.object({ householdId: objectIdSchema, recipeId: objectIdSchema });
export const householdSubmissionParams = z.object({ householdId: objectIdSchema, submissionId: objectIdSchema });
export const submissionParams = z.object({ submissionId: objectIdSchema });

export const submitInput = z.object({ note: z.string().trim().max(500).optional() });

export const adminListSubmissionsQuery = z.object({
  status: z.enum(SUBMISSION_STATUSES).default("submitted"),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

const httpUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((u) => /^https?:\/\//i.test(u), { message: "Must start with http:// or https://" });

/** What the admin can change on the way in. Everything is optional; unchanged fields keep the submitted value. */
export const approveInput = z.object({
  /** household-only ingredient id -> shared ingredient id */
  mappings: z.record(objectIdSchema, objectIdSchema).default({}),
  /** line numbers (0-based) to leave out of the shared recipe */
  dropLines: z.array(z.number().int().min(0).max(199)).max(200).default([]),
  edits: z
    .object({
      name: z.string().trim().min(1).max(200).optional(),
      description: z.string().trim().max(2000).optional(),
      servings: z.number().int().min(1).max(100).optional(),
      steps: z.array(z.string().trim().min(1).max(2000)).min(1).max(100).optional(),
      tags: z.array(z.string().trim().min(1).max(40)).max(30).optional(),
      prepTimeMinutes: z.number().int().min(0).max(100_000).optional(),
      cookTimeMinutes: z.number().int().min(0).max(100_000).optional(),
      imageUrl: httpUrl.optional(),
    })
    .default({}),
});

export const rejectInput = z.object({ reason: z.string().trim().min(3).max(500) });

export type ApproveInput = z.infer<typeof approveInput>;
