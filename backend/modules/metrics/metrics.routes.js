import { Router } from "express";
import { score } from "./metrics.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/score", authMiddleware, score);

export default router;