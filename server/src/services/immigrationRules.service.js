import { htmlToText, parseTableRows } from "../utils/htmlTables.js";

const RULES_URL = "https://www.gov.uk/guidance/immigration-rules/";
const CONTENT_API_URL = "https://www.gov.uk/api/content/guidance/immigration-rules/";

export const PAGES = {
  occupations: "immigration-rules-appendix-skilled-occupations",
  skilledWorker: "immigration-rules-appendix-skilled-worker",
  salaryList: "immigration-rules-appendix-immigration-salary-list",
};

// which points option in the rules each of our thresholds comes from:
const THRESHOLD_OPTIONS = {
  A: "general_threshold",
  D: "salary_list_threshold",
  E: "new_entrant_threshold",
  K: "health_education_threshold",
};

const EXISTING_WORKERS_ONLY =
  "only open to people who have held a Skilled Worker visa since before 22 July 2025";

// loads one page of the immigration rules as html plus the date it was last updated:
export async function fetchRulesPage(slug, fetchFn = fetch) {
  const res = await fetchFn(CONTENT_API_URL + slug);
  if (!res.ok) {
    throw new Error(`could not load ${slug} (${res.status})`);
  }
  const page = await res.json();
  return {
    html: page.details.body,
    updatedAt: new Date(page.public_updated_at),
    url: RULES_URL + slug,
  };
}

// "£33,400 (£17.13 per hour)" becomes 33400, "not applicable" becomes null:
function parsePounds(html) {
  const match = htmlToText(html).match(/£([\d,]+)/);
  return match ? Number(match[1].replace(/,/g, "")) : null;
}

function parseDate(text) {
  const date = new Date(`${text} UTC`);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`could not read the date "${text}" in the immigration rules`);
  }
  return date;
}

// splits "2111 Chemical scientists – only jobs in..." into code, title and the extra criteria:
function parseOccupationCell(html) {
  const match = htmlToText(html).match(/^(\d{4}) (.+)$/);
  if (!match) return null;
  const [title, ...criteria] = match[2].split(/\s+–\s+/);
  return {
    socCode: match[1],
    title: title.replace(/ (Note:|- ONLY).*$/, "").replace(/ \((England|Scotland|Wales|Northern Ireland)\)$/, ""),
    criteria: criteria.join(" – ") || null,
  };
}

// job titles are bullet points inside one cell:
function parseJobTitles(html) {
  return htmlToText(html)
    .split("•")
    .map((title) => title.trim())
    .filter(Boolean);
}

// finds the rows under a heading like "table 1a", each table on the page has its own h2:
function tableRows(html, tableName) {
  const section = html.split(/(?=<h2 )/).find((part) => part.startsWith(`<h2 id="table-${tableName}-`));
  if (!section) {
    throw new Error(`table ${tableName} is missing from the skilled occupations page`);
  }
  return parseTableRows(section);
}

export function parseThresholds(html) {
  const amounts = {};
  for (const [option, requirement] of parseTableRows(html)) {
    const name = THRESHOLD_OPTIONS[htmlToText(option || "")];
    if (name && !amounts[name]) amounts[name] = parsePounds(requirement);
  }

  const missing = Object.values(THRESHOLD_OPTIONS).filter((name) => !amounts[name]);
  if (missing.length > 0) {
    throw new Error(`could not find these salary thresholds: ${missing.join(", ")}`);
  }
  return Object.entries(amounts).map(([name, amount]) => ({ name, amount }));
}

// the temporary shortage list opens some lower skilled jobs to new applicants until a set date:
export function parseShortageList(html) {
  const list = html.match(/<strong>Temporary Shortage List<\/strong>(.*?)SW 6\.1B/s);
  const deadline = html.match(/Temporary Shortage List where:.*?before (\d{1,2} \w+ \d{4})/s);
  // the list is temporary, so it's fine if it has been removed:
  if (!list || !deadline) return new Map();

  const until = parseDate(deadline[1]);
  const entries = list[1].split(/(?=<li>\s*\d{4} )/).slice(1);
  return new Map(
    entries.map((entry) => {
      const jobs = [...entry.matchAll(/<li>([^<]+)<\/li>/g)].map((m) => m[1].trim());
      const onlyJobs = jobs.filter((job) => !/^\d{4} /.test(job));
      const note = onlyJobs.length > 0 ? `only these jobs: ${onlyJobs.join(", ")}` : null;
      return [entry.match(/\d{4}/)[0], { until, note }];
    })
  );
}

// the immigration salary list has a lower salary threshold, sometimes only for certain jobs or nations:
export function parseSalaryList(html) {
  const nations = ["England", "Scotland", "Wales", "Northern Ireland"];
  const list = new Map();

  for (const cells of parseTableRows(html)) {
    const occupation = parseOccupationCell(cells[0] || "");
    if (!occupation) continue;

    const included = nations.filter((_, i) => htmlToText(cells[i + 1]) === "Yes");
    const notes = [];
    if (occupation.criteria && occupation.criteria !== "all jobs") notes.push(occupation.criteria);
    if (included.length < nations.length) notes.push(`only in ${included.join(", ")}`);

    list.set(occupation.socCode, {
      until: parseDate(htmlToText(cells[5])),
      note: notes.join("; ") || null,
    });
  }
  return list;
}

// works out if a lower skilled job is open to new applicants through either of the lists:
function lowerSkilledEligibility(shortage, salaryList) {
  const routes = [shortage, salaryList].filter(Boolean);
  if (routes.length === 0) {
    return { eligible: false, eligibleUntil: null, eligibilityNote: EXISTING_WORKERS_ONLY };
  }
  // a list that covers every job in the code beats one that only covers a few:
  const unrestricted = routes.filter((route) => !route.note);
  const best = unrestricted.length > 0 ? unrestricted : routes;
  return {
    eligible: true,
    eligibleUntil: new Date(Math.max(...best.map((route) => route.until))),
    eligibilityNote: best.map((route) => route.note).filter(Boolean).join("; or ") || null,
  };
}

// joins the occupation tables and both lists into one row per soc code:
export function parseOccupations(html, shortageList = new Map(), salaryList = new Map()) {
  const occupations = new Map();

  function add(cell, titlesCell, details) {
    const parsed = parseOccupationCell(cell || "");
    if (!parsed) return;
    const { socCode, title } = parsed;

    // some codes are listed twice (a row per nation, or in two tables), the first one wins:
    if (occupations.has(socCode)) return;

    const onSalaryList = salaryList.get(socCode);
    occupations.set(socCode, {
      socCode,
      title,
      relatedTitles: parseJobTitles(titlesCell),
      goingRate: null,
      newEntrantRate: null,
      nationalPayScale: false,
      eligible: true,
      eligibleUntil: null,
      eligibilityNote: null,
      salaryListUntil: onSalaryList?.until ?? null,
      salaryListNote: onSalaryList?.note ?? null,
      ...details(socCode),
    });
  }

  const rates = (cells) => ({ goingRate: parsePounds(cells[2]), newEntrantRate: parsePounds(cells[5]) });
  const lowerSkilled = (code) => lowerSkilledEligibility(shortageList.get(code), salaryList.get(code));

  for (const cells of tableRows(html, "1")) {
    add(cells[0], cells[1], () => rates(cells));
  }
  for (const cells of tableRows(html, "1a")) {
    add(cells[0], cells[1], (code) => ({ ...rates(cells), ...lowerSkilled(code) }));
  }
  // nhs and teaching jobs follow national pay scales, so there's no single going rate:
  for (const cells of tableRows(html, "3")) {
    add(cells[0], cells[2], () => ({ nationalPayScale: true }));
  }
  for (const cells of tableRows(html, "3a")) {
    add(cells[0], cells[2], (code) => ({ nationalPayScale: true, ...lowerSkilled(code) }));
  }
  for (const cells of tableRows(html, "6")) {
    add(cells[0], cells[1], () => ({
      eligible: false,
      eligibilityNote: "not eligible for the Skilled Worker visa",
    }));
  }

  return [...occupations.values()];
}
