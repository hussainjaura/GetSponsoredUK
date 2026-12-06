// trims a string field, or gives back "" when it's missing or not a string:
const text = (value) => (typeof value === "string" ? value.trim() : "");

function invalid(res, message) {
  return res.status(400).json({ error: { message, code: "INVALID_VERDICT_INPUT" } });
}

// checks the fields from the job ad page before we run the full check:
export default function validateVerdict(req, res, next) {
  const body = req.body || {};
  const companyName = text(body.companyName);
  const jobTitle = text(body.jobTitle);
  // a plain number like 32000 is fine too:
  const salary = typeof body.salary === "number" ? String(body.salary) : text(body.salary);
  const socCode = text(body.socCode);

  if (companyName.length < 2 || companyName.length > 100) {
    return invalid(res, "Type a company name between 2 and 100 characters");
  }
  if (jobTitle.length > 100 || salary.length > 100) {
    return invalid(res, "The job title and salary can be at most 100 characters");
  }
  if (socCode && !/^\d{4}$/.test(socCode)) {
    return invalid(res, "The job code should be 4 digits");
  }
  if (body.isNewEntrant !== undefined && typeof body.isNewEntrant !== "boolean") {
    return invalid(res, "isNewEntrant should be true or false");
  }

  req.body = { companyName, jobTitle, salary, socCode: socCode || null, isNewEntrant: body.isNewEntrant === true };
  next();
}
