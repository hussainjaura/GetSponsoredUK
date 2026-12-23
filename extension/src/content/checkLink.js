// builds the link to the job ad checker with the open job already filled in:
export function buildCheckLink(siteUrl, { companyName, jobTitle, salary }) {
  const url = new URL("/check-job-ad", siteUrl);
  if (companyName) url.searchParams.set("company", companyName);
  if (jobTitle) url.searchParams.set("title", jobTitle);
  if (salary) url.searchParams.set("salary", salary);
  return url.href;
}
