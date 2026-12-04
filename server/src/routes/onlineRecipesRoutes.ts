import { Router } from "express";
import {
  createPlaceholderController,
  placeholderDetailController,
  searchOnlineController,
} from "../controllers/onlineRecipesController.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireHouseholdMember } from "../middleware/householdAuth.js";
import { importLimiter } from "../middleware/importLimiter.js";

/** Mount at /api/households, next to the other household routes. */
const router = Router();
const guard = [authenticate, requireHouseholdMember];

router.get("/:householdId/online-recipes/search", ...guard, importLimiter, searchOnlineController);
router.post("/:householdId/online-recipes/placeholders", ...guard, createPlaceholderController);
router.get("/:householdId/recipes/:recipeId/online", ...guard, importLimiter, placeholderDetailController);

export default router;
