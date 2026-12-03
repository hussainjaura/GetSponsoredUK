import prisma from "../config/prisma.js";
import normaliseName from "../utils/normaliseName.js";

export const MAX_RESULTS = 10;

// finds sponsors whose name contains something close to the query, using pg_trgm:
// the register has one row per route, so we group them into one result per company and town.
// ranking: exact name first, then names starting with the query, then trigram scores.
export async function findSponsorRows(query, limit = MAX_RESULTS, db = prisma) {
  return db.$queryRaw`
    SELECT
      "organisationName",
      "townCity",
      "county",
      array_agg(DISTINCT "typeRating") FILTER (WHERE "typeRating" IS NOT NULL) AS "typeRatings",
      array_agg(DISTINCT "route") FILTER (WHERE "route" IS NOT NULL) AS "routes",
      BOOL_OR("normalisedName" = ${query}) AS "exact",
      BOOL_OR("normalisedName" = ${query} OR "normalisedName" LIKE ${query} || ' %') AS "startsWith",
      MAX(word_similarity(${query}, "normalisedName")) AS "wordScore",
      MAX(similarity(${query}, "normalisedName")) AS "fullScore"
    FROM "Sponsor"
    WHERE ${query} <% "normalisedName"
    GROUP BY "organisationName", "townCity", "county"
    ORDER BY "exact" DESC, "startsWith" DESC, "wordScore" DESC, "fullScore" DESC, "organisationName"
    LIMIT ${limit}
  `;
}

// shapes a db row into what the api sends back:
export function toSearchResult(row) {
  const routes = row.routes || [];
  return {
    organisationName: row.organisationName,
    townCity: row.townCity,
    county: row.county,
    typeRatings: row.typeRatings || [],
    routes,
    canSponsorSkilledWorker: routes.includes("Skilled Worker"),
    score: Math.round(Math.max(Number(row.wordScore), Number(row.fullScore)) * 100) / 100,
    exactMatch: Boolean(row.exact),
  };
}

// searches the register by company name, returns at most 10 ranked results:
export async function searchSponsors(rawQuery, db = prisma) {
  const query = normaliseName(rawQuery);
  if (query.length < 2) {
    return [];
  }

  const rows = await findSponsorRows(query, MAX_RESULTS, db);
  return rows.map(toSearchResult);
}
