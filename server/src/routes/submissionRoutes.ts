import { Router } from "express";
import {
  listHouseholdSubmissionsController,
  submitRecipeController,
  withdrawSubmissionController,
} from "../controllers/submissionController.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireHouseholdMember } from "../middleware/householdAuth.js";

const router = Router();
const guard = [authenticate, requireHouseholdMember];

router.get("/:householdId/recipe-submissions", ...guard, listHouseholdSubmissionsController);
router.post("/:householdId/recipes/:recipeId/submissions", ...guard, submitRecipeController);
router.delete("/:householdId/recipe-submissions/:submissionId", ...guard, withdrawSubmissionController);

export default router;
