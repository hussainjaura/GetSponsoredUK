// the same limit as the form fields and the api:
const MAX_LENGTH = 100;

function clean(value) {
  return (value || "").replace(/\s+/g, " ").trim().slice(0, MAX_LENGTH);
}

// reads a job out of a link like /check-job-ad?company=Monzo&title=Engineer&salary=£40,000,
// or gives back null when the link has no job in it:
export function jobFromLink(params) {
  const fields = {
    companyName: clean(params.get("company")),
    jobTitle: clean(params.get("title")),
    salary: clean(params.get("salary")),
    location: clean(params.get("location")),
  };
  return fields.companyName || fields.jobTitle ? fields : null;
}
