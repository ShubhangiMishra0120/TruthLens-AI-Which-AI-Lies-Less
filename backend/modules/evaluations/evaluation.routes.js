import { Router } from "express";
import { evaluate, getAll, getOne, getVerification, getPublicStats } from "./evaluation.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";

const router = Router();

// Public route for landing stats
router.get("/public-stats", getPublicStats);

router.use(authMiddleware);

router.post("/evaluate",            evaluate);
router.get("/history",              getAll);
router.get("/:id/verification",     getVerification);   // NEW — must be before /:id
router.get("/:id",                  getOne);

export default router;