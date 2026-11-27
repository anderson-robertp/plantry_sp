import { Router } from "express";
import {
  adminApproveSubmissionController,
  adminGetSubmissionController,
  adminListSubmissionsController,
  adminRejectSubmissionController,
} from "../controllers/submissionController.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();
router.use(authenticate, requireAdmin);

router.get("/submissions", adminListSubmissionsController);
router.get("/submissions/:submissionId", adminGetSubmissionController);
router.post("/submissions/:submissionId/approve", adminApproveSubmissionController);
router.post("/submissions/:submissionId/reject", adminRejectSubmissionController);

export default router;
