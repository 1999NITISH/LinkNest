import { Router } from "express";
import { AnalyticsController } from "../controllers/analyticsController";
import { authenticate } from "../middleware/auth";

const router = Router();

// Protect all routes in this file
router.use(authenticate);

router.get("/:linkId", AnalyticsController.getLinkAnalytics);

export default router;
