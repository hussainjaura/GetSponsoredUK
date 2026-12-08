import prisma from "../config/prisma.js";
import { runJob } from "./runJob.js";
import {
  PAGES,
  fetchRulesPage,
  parseOccupations,
  parseSalaryList,
  parseShortageList,
  parseThresholds,
} from "../services/immigrationRules.service.js";

// there are 400+ job codes, so a short list means the page layout changed:
const MIN_EXPECTED_OCCUPATIONS = 300;

// downloads the rules from gov.uk and swaps both tables for the new figures:
export async function runSalaryImport({ db = prisma, fetchPage = fetchRulesPage } = {}) {
  const [occupationsPage, workerPage, salaryListPage] = await Promise.all([
    fetchPage(PAGES.occupations),
    fetchPage(PAGES.skilledWorker),
    fetchPage(PAGES.salaryList),
  ]);

  const thresholds = parseThresholds(workerPage.html).map((threshold) => ({
    ...threshold,
    effectiveFrom: workerPage.updatedAt,
    sourceUrl: workerPage.url,
  }));

  const occupations = parseOccupations(
    occupationsPage.html,
    parseShortageList(workerPage.html),
    parseSalaryList(salaryListPage.html)
  ).map((occupation) => ({
    ...occupation,
    effectiveFrom: occupationsPage.updatedAt,
    sourceUrl: occupationsPage.url,
  }));

  if (occupations.length < MIN_EXPECTED_OCCUPATIONS) {
    throw new Error(`only found ${occupations.length} occupations, not replacing the table`);
  }

  // one transaction, so a failed import never leaves half the rules missing:
  await db.$transaction([
    db.threshold.deleteMany(),
    db.threshold.createMany({ data: thresholds }),
    db.occupation.deleteMany(),
    db.occupation.createMany({ data: occupations }),
  ]);

  return { thresholds: thresholds.length, occupations: occupations.length };
}

// entry point for the weekly eventbridge lambda, the rules change far less often than the register:
export async function handler(event, context) {
  if (context) context.callbackWaitsForEmptyEventLoop = false;
  return runJob("import-salary-rules", () => runSalaryImport());
}
