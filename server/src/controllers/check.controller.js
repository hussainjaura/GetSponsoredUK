import { extractJobAd } from "../services/jobAdExtract.service.js";
import { checkVerdict } from "../services/verdictCheck.service.js";

export function jobAd(req, res, next) {
  try {
    res.json(extractJobAd(req.body.text));
  } catch (err) {
    next(err);
  }
}

export async function verdict(req, res, next) {
  try {
    res.json(await checkVerdict(req.body));
  } catch (err) {
    next(err);
  }
}
