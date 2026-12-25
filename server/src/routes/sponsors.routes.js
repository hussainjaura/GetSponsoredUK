import { Router } from "express";
import { browse, search } from "../controllers/sponsors.controller.js";
import validateSearchQuery from "../middleware/validateSearchQuery.js";
import validateBrowseQuery from "../middleware/validateBrowseQuery.js";
import { searchLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.get("/search", searchLimiter, validateSearchQuery, search);
router.get("/browse", searchLimiter, validateBrowseQuery, browse);

export default router;
