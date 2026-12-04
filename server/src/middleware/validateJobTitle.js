// checks ?title= looks like a job title before we search for it:
export default function validateJobTitle(req, res, next) {
  const title = typeof req.query.title === "string" ? req.query.title.trim() : "";

  if (title.length < 2 || title.length > 100) {
    return res.status(400).json({
      error: { message: "Type a job title between 2 and 100 characters", code: "INVALID_TITLE" },
    });
  }

  req.query.title = title;
  next();
}
