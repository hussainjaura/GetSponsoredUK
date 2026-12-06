import { Router } from "express";
import { jobAd, verdict } from "../controllers/check.controller.js";
import validateJobAd from "../middleware/validateJobAd.js";
import validateVerdict from "../middleware/validateVerdict.js";
import { checkLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.post("/job-ad", checkLimiter, validateJobAd, jobAd);
router.post("/verdict", checkLimiter, validateVerdict, verdict);

export default router;
