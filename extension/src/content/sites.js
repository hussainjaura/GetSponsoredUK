// selectors for the parts of a job we read, newest layout first. job sites change these often:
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
    titleSelectors: [
      ".job-details-jobs-unified-top-card__job-title",
      ".jobs-unified-top-card__job-title",
      ".top-card-layout__title",
    ],
    salarySelectors: [
      ".job-details-fit-level-preferences button",
      ".job-details-preferences-and-skills__pill",
      ".job-details-jobs-unified-top-card__job-insight",
      ".compensation__salary",
    ],
    cardSelectors: [
      ".job-card-container .artdeco-entity-lockup__subtitle",
      ".job-card-container__primary-description",
      // the public job search you see when logged out:
      ".base-search-card__subtitle",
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
    titleSelectors: ["[data-testid='jobsearch-JobInfoHeader-title']", ".jobsearch-JobInfoHeader-title"],
    salarySelectors: ["#salaryInfoAndJobType span", "#salaryInfoAndJobType"],
    cardSelectors: ["[data-testid='company-name']", ".job_seen_beacon .companyName"],
  },
];

// finds which job site we are on, or null if it's not one we support:
export function getSite(hostname) {
  return SITES.find((site) => site.hostPattern.test(hostname)) || null;
}

// goes through the selectors in order and returns the first text that passes the check:
function findText(selectors, doc, accept = Boolean) {
  for (const selector of selectors) {
    const texts = [...doc.querySelectorAll(selector)].map((el) => el.textContent.replace(/\s+/g, " ").trim());
    const match = texts.find(accept);
    if (match) {
      return match;
    }
  }
  return "";
}

// reads the company name of the job that is open right now:
export function readCompanyName(site, doc = document) {
  return findText(site.companySelectors, doc);
}

// indeed adds a hidden "- job post" after the title:
export function readJobTitle(site, doc = document) {
  return findText(site.titleSelectors, doc).replace(/\s*-\s*job post$/i, "");
}

// the salary sits next to things like "Remote" or "Full-time", so it has to have pounds in it:
export function readSalary(site, doc = document) {
  return findText(site.salarySelectors, doc, (text) => /£\s?\d/.test(text));
}

// finds the company name of every job in the list, using the first selector that matches:
export function readJobCards(site, doc = document) {
  for (const selector of site.cardSelectors) {
    const cards = [...doc.querySelectorAll(selector)]
      .map((nameEl) => ({ nameEl, companyName: nameEl.textContent.trim() }))
      .filter((card) => card.companyName);
    if (cards.length) {
      return cards;
    }
  }
  return [];
}
