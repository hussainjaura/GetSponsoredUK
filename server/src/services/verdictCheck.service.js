import prisma from "../config/prisma.js";
import { searchSponsors } from "./sponsorSearch.service.js";
import { suggestOccupations } from "./occupationSuggest.service.js";
import { parseSalary } from "./salaryParser.service.js";
import { compareSalary, loadThresholds } from "./salaryCheck.service.js";
import { decideVerdict, pickSponsorMatch } from "./verdict.service.js";

// below this we'd rather ask the user than guess the job code:
const MIN_GUESS_SCORE = 0.5;

// runs a lookup but keeps going with null if it fails, so the user still gets a partial answer:
async function tryOrNull(label, work) {
  try {
    return await work();
  } catch (err) {
    console.error(`verdict check: ${label} failed:`, err.message);
    return null;
  }
}

// uses the job code the user picked, or our best guess from the job title:
async function findOccupation(socCode, jobTitle, db, now) {
  if (socCode) return db.occupation.findUnique({ where: { socCode } });
  if (!jobTitle) return null;
  const [best] = await suggestOccupations(jobTitle, db, now);
  if (!best || best.score < MIN_GUESS_SCORE) return null;
  return db.occupation.findUnique({ where: { socCode: best.socCode } });
}

/**
 * looks everything up for one job and returns the verdict with its reasons.
 * input is what the user confirmed on the job ad page.
 */
export async function checkVerdict(input, db = prisma, now = new Date()) {
  const { companyName, jobTitle, salary: salaryText, socCode, isNewEntrant = false } = input;
  const userContext = { isNewEntrant, now };

  const [sponsorResults, occupation, thresholds] = await Promise.all([
    tryOrNull("sponsor search", () => searchSponsors(companyName, db)),
    tryOrNull("occupation lookup", () => findOccupation(socCode, jobTitle, db, now)),
    tryOrNull("thresholds", () => loadThresholds(db)),
  ]);

  const salary = parseSalary(salaryText);
  const salaryComparison = compareSalary(salary?.annual, occupation, thresholds || {}, userContext);
  const sponsorMatch = pickSponsorMatch(sponsorResults);
  const { verdict, reasons } = decideVerdict({ companyName, sponsorMatch, occupation, salary, salaryComparison, userContext, now });

  return {
    verdict,
    reasons,
    sponsor: sponsorMatch.sponsor,
    occupation: occupation && {
      socCode: occupation.socCode,
      title: occupation.title,
      goingRate: occupation.goingRate,
      newEntrantRate: occupation.newEntrantRate,
      sourceUrl: occupation.sourceUrl,
    },
    salary,
    salaryComparison,
  };
}
