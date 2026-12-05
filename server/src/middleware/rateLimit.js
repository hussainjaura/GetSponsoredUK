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

// pasted job ads are much bigger than a search, so we allow fewer per minute:
export const checkLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    error: { message: "Too many checks, please wait a minute and try again", code: "RATE_LIMITED" },
  },
});
