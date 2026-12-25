import { browseSponsors } from "../services/sponsorBrowse.service.js";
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

export async function browse(req, res, next) {
  try {
    const { town, word, page } = res.locals.browse;
    res.json({ town, word, ...(await browseSponsors({ town, word, page })) });
  } catch (err) {
    next(err);
  }
}
