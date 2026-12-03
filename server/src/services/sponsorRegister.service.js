import parseCsv from "../utils/parseCsv.js";
import normaliseName from "../utils/normaliseName.js";

export const REGISTER_PAGE_URL =
  "https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers";

// gov.uk's content api returns the page as json, so we don't have to scrape html:
const CONTENT_API_URL =
  "https://www.gov.uk/api/content/government/publications/register-of-licensed-sponsors-workers";

// the csv headers we expect, mapped to our sponsor fields:
const COLUMNS = {
  "organisation name": "organisationName",
  "town/city": "townCity",
  county: "county",
  "type & rating": "typeRating",
  route: "route",
};

// trims and squashes spaces, empty values become null:
function clean(value) {
  if (value === undefined) return null;
  const trimmed = value.replace(/\s+/g, " ").trim();
  return trimmed === "" ? null : trimmed;
}

// picks the csv link out of the content api response:
export function findCsvUrl(pageJson) {
  const attachments = pageJson?.details?.attachments || [];
  const csv = attachments.find(
    (a) => a.content_type === "text/csv" || /\.csv$/i.test(a.url || "")
  );
  return csv ? csv.url : null;
}

export async function fetchLatestCsvUrl() {
  const res = await fetch(CONTENT_API_URL);
  if (!res.ok) {
    throw new Error(`could not load the sponsor register page (${res.status})`);
  }
  const url = findCsvUrl(await res.json());
  if (!url) {
    throw new Error("no csv link found on the sponsor register page");
  }
  return url;
}

// turns the raw register csv into sponsor rows ready to save:
export function parseRegister(csvText) {
  const [header, ...lines] = parseCsv(csvText);
  if (!header) {
    throw new Error("sponsor register csv is empty");
  }

  const fieldIndex = {};
  header.forEach((name, i) => {
    const field = COLUMNS[name.trim().toLowerCase()];
    if (field) fieldIndex[field] = i;
  });

  // fails loudly if gov.uk renames a column, rather than importing blanks:
  const missing = Object.values(COLUMNS).filter((f) => fieldIndex[f] === undefined);
  if (missing.length > 0) {
    throw new Error(`sponsor register csv is missing columns: ${missing.join(", ")}`);
  }

  const seen = new Set();
  const sponsors = [];

  for (const line of lines) {
    const sponsor = {};
    for (const [field, i] of Object.entries(fieldIndex)) {
      sponsor[field] = clean(line[i]);
    }
    if (!sponsor.organisationName) continue;

    sponsor.normalisedName = normaliseName(sponsor.organisationName);

    // the register has some exact duplicate lines, we only keep one:
    const key = [sponsor.organisationName, sponsor.townCity, sponsor.county, sponsor.typeRating, sponsor.route]
      .join("|")
      .toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    sponsors.push(sponsor);
  }

  return sponsors;
}
