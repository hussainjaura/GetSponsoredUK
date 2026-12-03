import { Router } from "express";
import { search } from "../controllers/sponsors.controller.js";
import validateSearchQuery from "../middleware/validateSearchQuery.js";
import { searchLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.get("/search", searchLimiter, validateSearchQuery, search);

export default router;
