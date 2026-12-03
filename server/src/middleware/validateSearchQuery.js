// checks ?q= is a sensible company name before we hit the database:
export default function validateSearchQuery(req, res, next) {
  const q = req.query.q;

  if (typeof q !== "string" || q.trim().length < 2) {
    return res.status(400).json({
      error: { message: "Type at least 2 characters of a company name", code: "INVALID_QUERY" },
    });
  }

  if (q.length > 100) {
    return res.status(400).json({
      error: { message: "Company name is too long (max 100 characters)", code: "INVALID_QUERY" },
    });
  }

  req.query.q = q.trim();
  next();
}
