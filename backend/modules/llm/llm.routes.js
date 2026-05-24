import { Router } from "express";
import { generate } from "./llm.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/generate", authMiddleware, generate);

export default router;