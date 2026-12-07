import { Router } from "express";
import { meta } from "../controllers/meta.controller.js";
import { searchLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.get("/", searchLimiter, meta);

export default router;
