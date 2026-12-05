import { Router } from "express";
import { jobAd } from "../controllers/check.controller.js";
import validateJobAd from "../middleware/validateJobAd.js";
import { checkLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.post("/job-ad", checkLimiter, validateJobAd, jobAd);

export default router;
