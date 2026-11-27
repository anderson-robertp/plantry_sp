import type { NextFunction, Request, RequestHandler, Response } from "express";
import {
  adminApproveSubmission,
  adminGetSubmission,
  adminListSubmissions,
  adminRejectSubmission,
  listHouseholdSubmissions,
  submitRecipe,
  withdrawSubmission,
} from "../services/recipeSubmission.js";
import { AppError } from "../utils/errors.js";
import {
  adminListSubmissionsQuery,
  approveInput,
  householdSubmissionParams,
  rejectInput,
  submissionParams,
  submitInput,
  submitParams,
} from "../validation/submission.js";

const userIdOf = (req: Request): string => {
  if (!req.userId) throw new AppError("Authentication required", 401, "unauthenticated");
  return req.userId;
};

const handler =
  (fn: (req: Request, res: Response) => Promise<void>): RequestHandler =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res);
    } catch (error) {
      next(error);
    }
  };

/** One line per change to shared data, so there is a trail of who did what. */
function audit(req: Request, event: string, details: Record<string, unknown>): void {
  console.info(JSON.stringify({ event, by: req.userId, at: new Date().toISOString(), ...details }));
}

// households
export const submitRecipeController = handler(async (req, res) => {
  const { householdId, recipeId } = submitParams.parse(req.params);
  const { note } = submitInput.parse(req.body ?? {});
  res.status(201).json(await submitRecipe(userIdOf(req), householdId, recipeId, note));
});

export const withdrawSubmissionController = handler(async (req, res) => {
  const { householdId, submissionId } = householdSubmissionParams.parse(req.params);
  await withdrawSubmission(householdId, submissionId);
  res.status(204).end();
});

export const listHouseholdSubmissionsController = handler(async (req, res) => {
  const { householdId } = submitParams.pick({ householdId: true }).parse(req.params);
  res.json(await listHouseholdSubmissions(householdId));
});

// admins
export const adminListSubmissionsController = handler(async (req, res) => {
  res.json(await adminListSubmissions(adminListSubmissionsQuery.parse(req.query)));
});

export const adminGetSubmissionController = handler(async (req, res) => {
  const { submissionId } = submissionParams.parse(req.params);
  res.json(await adminGetSubmission(submissionId));
});

export const adminApproveSubmissionController = handler(async (req, res) => {
  const { submissionId } = submissionParams.parse(req.params);
  const result = await adminApproveSubmission(userIdOf(req), submissionId, approveInput.parse(req.body ?? {}));
  audit(req, "admin.submission.approve", { submissionId, globalRecipeId: result.globalRecipeId });
  res.status(201).json(result);
});

export const adminRejectSubmissionController = handler(async (req, res) => {
  const { submissionId } = submissionParams.parse(req.params);
  const { reason } = rejectInput.parse(req.body);
  const result = await adminRejectSubmission(userIdOf(req), submissionId, reason);
  audit(req, "admin.submission.reject", { submissionId });
  res.json(result);
});
