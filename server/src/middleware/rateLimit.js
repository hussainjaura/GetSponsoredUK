import rateLimit from "express-rate-limit";

// stops one person hammering the search, the limit is per ip:
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    error: { message: "Too many searches, please wait a minute and try again", code: "RATE_LIMITED" },
  },
});
