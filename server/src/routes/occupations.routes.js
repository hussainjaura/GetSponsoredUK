import { Router } from "express";
import { suggest } from "../controllers/occupations.controller.js";
import validateJobTitle from "../middleware/validateJobTitle.js";
import { searchLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.get("/suggest", searchLimiter, validateJobTitle, suggest);

export default router;
