import { Prisma } from "@prisma/client";
import prisma from "../config/prisma.js";
import normaliseName from "../utils/normaliseName.js";

export const PAGE_SIZE = 20;

// the register has towns typed as "LONDON" or "London,", so both sides get tidied the same way:
export function tidyTown(town) {
  return town.replace(/\s+/g, " ").replace(/^[ ,.]+|[ ,.]+$/g, "").toLowerCase();
}

// one row per company in the town, only companies with a skilled worker licence:
function companiesInTown(town, word) {
  const nameFilter = word ? Prisma.sql`AND "normalisedName" LIKE ${`%${word}%`}` : Prisma.empty;

  return Prisma.sql`
    SELECT
      "organisationName",
      "townCity",
      "county",
      MIN("normalisedName") AS "sortName",
      array_agg(DISTINCT "typeRating") FILTER (WHERE "typeRating" IS NOT NULL) AS "typeRatings",
      array_agg(DISTINCT "route") FILTER (WHERE "route" IS NOT NULL) AS "routes"
    FROM "Sponsor"
    WHERE lower(btrim("townCity", ' ,.')) = ${town} ${nameFilter}
    GROUP BY "organisationName", "townCity", "county"
    HAVING BOOL_OR("route" = 'Skilled Worker')
  `;
}

// lists skilled worker sponsors in a town a to z, a page at a time:
// word is optional and keeps only companies with it in their name, e.g. "software".
export async function browseSponsors({ town, word = "", page = 1 }, db = prisma) {
  const companies = companiesInTown(tidyTown(town), normaliseName(word));

  const [rows, counts] = await Promise.all([
    db.$queryRaw`
      ${companies}
      ORDER BY "sortName", "organisationName", "townCity", "county"
      LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}
    `,
    db.$queryRaw`SELECT COUNT(*)::int AS "total" FROM (${companies}) AS companies`,
  ]);

  const total = counts[0].total;
  return {
    page,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
    results: rows.map((row) => ({
      organisationName: row.organisationName,
      townCity: row.townCity,
      county: row.county,
      typeRatings: row.typeRatings || [],
      routes: row.routes || [],
      canSponsorSkilledWorker: true,
    })),
  };
}
