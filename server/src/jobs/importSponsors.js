import prisma from "../config/prisma.js";
import { runJob } from "./runJob.js";
import { fetchLatestCsvUrl, parseRegister } from "../services/sponsorRegister.service.js";

// 5000 rows x 7 columns stays well under postgres' limit on query parameters:
const BATCH_SIZE = 5000;
// the real register has 100k+ rows, so a tiny file means something went wrong upstream:
const MIN_EXPECTED_ROWS = 1000;

// swaps the whole sponsor table for the new register in one transaction:
// a plain upsert would leave companies that lost their licence in the table, so we replace instead.
// searches keep seeing the old rows until the transaction commits.
export async function saveSponsors(db, sponsors) {
  const importedAt = new Date();

  await db.$transaction(
    async (tx) => {
      await tx.sponsor.deleteMany();
      for (let i = 0; i < sponsors.length; i += BATCH_SIZE) {
        const batch = sponsors.slice(i, i + BATCH_SIZE).map((s) => ({ ...s, importedAt }));
        await tx.sponsor.createMany({ data: batch });
      }
    },
    // big imports take a while, so we raise prisma's default 5 second limit:
    { timeout: 5 * 60 * 1000, maxWait: 30 * 1000 }
  );
}

// downloads the latest register, saves it and records the import:
export async function runImport({ db = prisma, fetchFn = fetch, getCsvUrl = fetchLatestCsvUrl } = {}) {
  const csvUrl = await getCsvUrl();

  const res = await fetchFn(csvUrl);
  if (!res.ok) {
    throw new Error(`could not download the sponsor register (${res.status})`);
  }

  const sponsors = parseRegister(await res.text());
  if (sponsors.length < MIN_EXPECTED_ROWS) {
    throw new Error(`only ${sponsors.length} sponsors in the csv, not replacing the table`);
  }

  await saveSponsors(db, sponsors);
  const record = await db.import.create({
    data: { source: csvUrl, rowsImported: sponsors.length },
  });

  return { rowsImported: record.rowsImported, source: csvUrl, importedAt: record.importedAt };
}

// entry point for the daily eventbridge lambda:
export async function handler(event, context) {
  // the db pool stays open between runs, so lambda shouldn't wait for it to close:
  if (context) context.callbackWaitsForEmptyEventLoop = false;
  return runJob("import-sponsors", () => runImport());
}
