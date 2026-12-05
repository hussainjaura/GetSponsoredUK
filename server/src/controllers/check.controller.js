import { extractJobAd } from "../services/jobAdExtract.service.js";

export function jobAd(req, res, next) {
  try {
    res.json(extractJobAd(req.body.text));
  } catch (err) {
    next(err);
  }
}
