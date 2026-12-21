// selectors for the company name, newest layout first. job sites change these often:
const SITES = [
  {
    name: "linkedin",
    hostPattern: /(^|\.)linkedin\.com$/,
    companySelectors: [
      ".job-details-jobs-unified-top-card__company-name a",
      ".job-details-jobs-unified-top-card__company-name",
      ".jobs-unified-top-card__company-name a",
      ".jobs-unified-top-card__company-name",
      // the public job page you see when logged out:
      ".topcard__org-name-link",
    ],
  },
  {
    name: "indeed",
    hostPattern: /(^|\.)indeed\.com$/,
    companySelectors: [
      "[data-testid='inlineHeader-companyName'] a",
      "[data-testid='inlineHeader-companyName']",
      "[data-company-name='true']",
      ".jobsearch-JobInfoHeader-companyNameLink",
    ],
  },
];

// finds which job site we are on, or null if it's not one we support:
export function getSite(hostname) {
  return SITES.find((site) => site.hostPattern.test(hostname)) || null;
}

// reads the company name of the job that is open right now:
export function readCompanyName(site, doc = document) {
  for (const selector of site.companySelectors) {
    const text = doc.querySelector(selector)?.textContent?.trim();
    if (text) {
      return text;
    }
  }
  return "";
}
