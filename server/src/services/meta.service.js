import prisma from "../config/prisma.js";

// turns a date into yyyy-mm-dd, or null when we have nothing:
function toDay(date) {
  return date ? date.toISOString().slice(0, 10) : null;
}

// tells the frontend how fresh the sponsor register and salary rules are:
export async function getMeta(db = prisma) {
  const [lastImport, latestThreshold, latestOccupation] = await Promise.all([
    db.import.findFirst({ orderBy: { importedAt: "desc" } }),
    db.threshold.findFirst({ orderBy: { effectiveFrom: "desc" } }),
    db.occupation.findFirst({ orderBy: { effectiveFrom: "desc" } }),
  ]);

  return {
    sponsors: {
      lastUpdated: toDay(lastImport?.importedAt),
      rows: lastImport?.rowsImported ?? null,
      sourceUrl: lastImport?.source ?? null,
    },
    thresholds: {
      effectiveFrom: toDay(latestThreshold?.effectiveFrom),
      sourceUrl: latestThreshold?.sourceUrl ?? null,
    },
    occupations: {
      effectiveFrom: toDay(latestOccupation?.effectiveFrom),
      sourceUrl: latestOccupation?.sourceUrl ?? null,
    },
  };
}
