import { suggestOccupations } from "../services/occupationSuggest.service.js";

export async function suggest(req, res, next) {
  try {
    const title = req.query.title;
    const suggestions = await suggestOccupations(title);
    res.json({ title, count: suggestions.length, suggestions });
  } catch (err) {
    next(err);
  }
}
