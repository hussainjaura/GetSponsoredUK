import { isEligible } from "./occupationSuggest.service.js";

export const VERDICTS = { likely: "likely", check: "check", unlikely: "unlikely" };

const gbp = (amount) => `£${Math.round(amount).toLocaleString("en-GB")}`;

const ok = (text) => ({ level: "ok", text });
const warn = (text) => ({ level: "warn", text });
const bad = (text) => ({ level: "bad", text });

// turns the search results for a company name into one match we can reason about:
export function pickSponsorMatch(results) {
  if (!results) return { status: "unknown", sponsor: null };
  if (results.length === 0) return { status: "none", sponsor: null };
  const [top] = results;
  return { status: top.exactMatch ? "exact" : "closest", sponsor: top };
}

function sponsorReasons(companyName, match) {
  const { status, sponsor } = match;
  if (status === "unknown") return [warn("We couldn't check the sponsor register just now, so check the company yourself.")];
  if (status === "none") {
    return [bad(`We couldn't find “${companyName}” on the register of licensed sponsors. Check the spelling or the company's legal name.`)];
  }

  const rating = sponsor.typeRatings.find((type) => type.includes("Worker")) || sponsor.typeRatings[0];
  const reasons = [];
  if (status === "closest") {
    reasons.push(warn(`The closest match on the register is ${sponsor.organisationName}. Make sure this is the same company.`));
  }

  if (!sponsor.canSponsorSkilledWorker) {
    reasons.push(bad(`${sponsor.organisationName} is a licensed sponsor, but not for the Skilled Worker route.`));
  } else if (rating && rating.includes("B rating")) {
    reasons.push(warn(`${sponsor.organisationName} has a B rating, which usually means it can't take on new sponsored workers until it's back to an A rating.`));
  } else {
    // "Worker (A rating)" reads better as just "A rating":
    const grade = rating?.match(/\((.+ rating)\)/)?.[1];
    reasons.push(ok(`${sponsor.organisationName} is a licensed Skilled Worker sponsor${grade ? ` (${grade})` : ""}.`));
  }
  return reasons;
}

function occupationReasons(occupation, now) {
  if (!occupation) {
    return [warn("We couldn't match the job title to an official job code, so we can't check the role or the going rate.")];
  }

  const name = `${occupation.title} (${occupation.socCode})`;
  if (!isEligible(occupation, now)) {
    return [bad(`${name} isn't on the list of jobs that can be sponsored for new Skilled Worker visas.`)];
  }

  const reasons = [ok(`${name} is an eligible occupation.`)];
  if (occupation.eligibleUntil) {
    const until = new Date(occupation.eligibleUntil).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    reasons.push(warn(`This job is only on a temporary list until ${until}.`));
  }
  if (occupation.eligibilityNote) reasons.push(warn(`There are extra conditions for this job: ${occupation.eligibilityNote}.`));
  return reasons;
}

function salaryReasons(salary, comparison, occupation, userContext) {
  if (!salary) return [warn("The ad doesn't give a salary, so we can't check it against the minimum. Ask the employer.")];
  if (comparison.status === "unknown") return [];

  const { best, annual, shortfall } = comparison;
  const reasons = [];
  if (comparison.status === "meets") {
    reasons.push(ok(`${gbp(annual)} meets the ${gbp(best.required)} needed for this job (${best.label.toLowerCase()}).`));
  } else if (comparison.status === "close") {
    reasons.push(warn(`${gbp(annual)} is ${gbp(shortfall)} under the ${gbp(best.required)} needed for this job, close enough that it's worth asking the employer.`));
  } else {
    reasons.push(bad(`${gbp(annual)} is below the ${gbp(best.required)} needed for this job (${best.label.toLowerCase()}).`));
  }

  if (best.note) reasons.push(warn(`The lower salary list rate only applies to: ${best.note}.`));
  if (comparison.goingRateUnknown) {
    reasons.push(warn("This job follows a national pay scale, so check the pay band meets its going rate."));
  }
  if (salary.proRata || salary.partTime) {
    reasons.push(warn("The ad mentions part time or pro rata. The going rate is reduced to match your hours, so check the full-time figure."));
  }
  // the spec wants us to point out the new entrant rate when it could change the answer:
  if (!userContext.isNewEntrant && comparison.status !== "meets" && occupation?.newEntrantRate) {
    reasons.push(warn(`If you're switching from a Student or Graduate visa or are under 26, the new entrant going rate for this job is lower (${gbp(occupation.newEntrantRate)}). Answer the new entrant question to check.`));
  }
  return reasons;
}

/**
 * works out the overall verdict from the sponsor match, the job code and the salary check.
 * any red reason makes it unlikely, any amber one makes it check further, otherwise likely.
 */
export function decideVerdict({ companyName, sponsorMatch, occupation, salary, salaryComparison, userContext = {}, now = new Date() }) {
  const reasons = [
    ...sponsorReasons(companyName, sponsorMatch),
    ...occupationReasons(occupation, now),
    ...salaryReasons(salary, salaryComparison, occupation, userContext),
  ];

  let verdict = VERDICTS.likely;
  if (reasons.some((reason) => reason.level === "bad")) verdict = VERDICTS.unlikely;
  else if (reasons.some((reason) => reason.level === "warn")) verdict = VERDICTS.check;

  return { verdict, reasons };
}
