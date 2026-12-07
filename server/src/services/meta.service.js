import prisma from "../config/prisma.js";
import { latestThresholds } from "./salaryCheck.service.js";

// turns a date into yyyy-mm-dd, or null when we have nothing:
function toDay(date) {
  return date ? date.toISOString().slice(0, 10) : null;
}

// boils the current thresholds down to { general_threshold: 41700, ... } plus their newest date:
function summariseThresholds(rows) {
  const latest = Object.values(latestThresholds(rows));
  const amounts = Object.fromEntries(latest.map((row) => [row.name, row.amount]));
  const newest = latest.reduce((best, row) => (!best || row.effectiveFrom > best.effectiveFrom ? row : best), null);
  return { effectiveFrom: toDay(newest?.effectiveFrom), sourceUrl: newest?.sourceUrl ?? null, amounts };
}

// tells the frontend how fresh the sponsor register and salary rules are:
export async function getMeta(db = prisma) {
  const [lastImport, thresholdRows, latestOccupation] = await Promise.all([
    db.import.findFirst({ orderBy: { importedAt: "desc" } }),
    db.threshold.findMany(),
    db.occupation.findFirst({ orderBy: { effectiveFrom: "desc" } }),
  ]);

  return {
    sponsors: {
      lastUpdated: toDay(lastImport?.importedAt),
      rows: lastImport?.rowsImported ?? null,
      sourceUrl: lastImport?.source ?? null,
    },
    thresholds: summariseThresholds(thresholdRows),
    occupations: {
      effectiveFrom: toDay(latestOccupation?.effectiveFrom),
      sourceUrl: latestOccupation?.sourceUrl ?? null,
    },
  };
}
