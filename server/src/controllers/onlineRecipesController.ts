import type { NextFunction, Request, RequestHandler, Response } from "express";
import { createPlaceholder, getPlaceholderDetail, searchOnline } from "../services/onlineRecipes.js";
import { householdParams, placeholderInput, recipeParams, searchQuery } from "../validation/onlineRecipes.js";

const handler =
  (fn: (req: Request, res: Response) => Promise<void>): RequestHandler =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res);
    } catch (error) {
      next(error);
    }
  };

export const searchOnlineController = handler(async (req, res) => {
  householdParams.parse(req.params);
  res.json(await searchOnline(searchQuery.parse(req.query).q));
});

export const createPlaceholderController = handler(async (req, res) => {
  const { householdId } = householdParams.parse(req.params);
  const { externalId, name } = placeholderInput.parse(req.body);
  const { recipe, created } = await createPlaceholder(householdId, { externalId, name });
  res.status(created ? 201 : 200).json(recipe);
});

export const placeholderDetailController = handler(async (req, res) => {
  const { householdId, recipeId } = recipeParams.parse(req.params);
  res.json(await getPlaceholderDetail(householdId, recipeId));
});
