import { getMeta } from "../services/meta.service.js";

export async function meta(req, res, next) {
  try {
    res.json(await getMeta());
  } catch (err) {
    next(err);
  }
}
