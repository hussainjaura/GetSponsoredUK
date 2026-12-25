const MAX_LENGTH = 100;
const MAX_PAGE = 9999;

function badRequest(res, message) {
  return res.status(400).json({ error: { message, code: "INVALID_QUERY" } });
}

// checks ?town=, ?word= and ?page= and leaves the tidy values in res.locals.browse:
export default function validateBrowseQuery(req, res, next) {
  const { town, word = "", page = "1" } = req.query;

  if (typeof town !== "string" || town.replace(/[ ,.]/g, "").length < 2) {
    return badRequest(res, "Type at least 2 characters of a town or city");
  }
  if (typeof word !== "string" || town.length > MAX_LENGTH || word.length > MAX_LENGTH) {
    return badRequest(res, "Town and name filter must be 100 characters or less");
  }
  if (typeof page !== "string" || !/^[1-9]\d{0,3}$/.test(page)) {
    return badRequest(res, `Page must be a number from 1 to ${MAX_PAGE}`);
  }

  res.locals.browse = { town: town.trim(), word: word.trim(), page: Number(page) };
  next();
}
