import prisma from "../config/prisma.js";

// salaries within 10% under what's needed count as close, not clearly too low:
export const CLOSE_MARGIN = 0.1;

// new entrants only need 70% of the going rate (option E in the rules):
const NEW_ENTRANT_SHARE = 0.7;

// keeps the newest row for each threshold name, e.g. general_threshold:
export function latestThresholds(rows) {
  const latest = {};
  for (const row of rows) {
    if (!latest[row.name] || row.effectiveFrom > latest[row.name].effectiveFrom) {
      latest[row.name] = row;
    }
  }
  return latest;
}

export async function loadThresholds(db = prisma) {
  return latestThresholds(await db.threshold.findMany());
}

function buildOption(option, label, threshold, goingRate, note = null) {
  if (!threshold) return null;
  return {
    option,
    label,
    threshold: threshold.amount,
    goingRate,
    // you need to meet both the flat threshold and the going rate for the job:
    required: Math.max(threshold.amount, goingRate ?? 0),
    note,
  };
}

// lists the salary options from the rules that this job and person could use:
export function salaryOptions(occupation, thresholds, { isNewEntrant = false, now = new Date() } = {}) {
  const goingRate = occupation.goingRate ?? null;
  const options = [buildOption("A", "Standard rate", thresholds.general_threshold, goingRate)];

  if (occupation.salaryListUntil && now < new Date(occupation.salaryListUntil)) {
    options.push(
      buildOption("D", "Immigration Salary List", thresholds.salary_list_threshold, goingRate, occupation.salaryListNote)
    );
  }

  if (isNewEntrant) {
    const newEntrantRate = occupation.newEntrantRate ?? (goingRate ? Math.round(goingRate * NEW_ENTRANT_SHARE) : null);
    options.push(buildOption("E", "New entrant rate", thresholds.new_entrant_threshold, newEntrantRate));
  }

  return options.filter(Boolean);
}

// picks the option that works best for the person, a clean pass beats one with conditions:
function pickBest(annual, options) {
  const passing = options.filter((option) => annual >= option.required);
  const cleanPass = passing.find((option) => !option.note);
  if (cleanPass || passing.length > 0) return cleanPass || passing[0];
  return options.reduce((a, b) => (b.required < a.required ? b : a));
}

/**
 * compares a yearly salary with the options that apply to this job.
 * status is "meets", "close" or "below", or "unknown" when there's no salary or no options.
 */
export function compareSalary(annual, occupation, thresholds, userContext = {}) {
  const options = occupation ? salaryOptions(occupation, thresholds, userContext) : [];
  if (!annual || options.length === 0) {
    return { status: "unknown", annual: annual || null, options, best: null, shortfall: null };
  }

  const best = pickBest(annual, options);
  const shortfall = Math.max(0, best.required - annual);
  let status = "meets";
  if (shortfall > 0) status = shortfall <= best.required * CLOSE_MARGIN ? "close" : "below";

  return {
    status,
    annual,
    options,
    best,
    shortfall,
    // nhs and teaching jobs use national pay scales, so we can't check the going rate:
    goingRateUnknown: best.goingRate === null,
  };
}
