import { Router } from "express";
import { LinkController } from "../controllers/linkController";
import { authenticate } from "../middleware/auth";
import { validateLinkCreate } from "../middleware/validation";

const router = Router();

// Protect all routes in this file
router.use(authenticate);

router.post("/", validateLinkCreate, LinkController.createLink);
router.get("/", LinkController.getUserLinks);

export default router;
