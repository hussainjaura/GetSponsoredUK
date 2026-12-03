import { searchSponsors } from "../services/sponsorSearch.service.js";

export async function search(req, res, next) {
  try {
    const q = req.query.q;
    const results = await searchSponsors(q);
    res.json({ query: q, count: results.length, results });
  } catch (err) {
    next(err);
  }
}
