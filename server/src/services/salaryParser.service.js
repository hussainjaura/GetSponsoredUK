// the working pattern we assume when turning hourly or daily pay into a yearly figure:
export const HOURS_PER_WEEK = 37.5;
export const WEEKS_PER_YEAR = 52;
const DAYS_PER_YEAR = 5 * WEEKS_PER_YEAR;

const MULTIPLIERS = {
  hour: HOURS_PER_WEEK * WEEKS_PER_YEAR,
  day: DAYS_PER_YEAR,
  month: 12,
  year: 1,
};

const PERIOD_PATTERNS = [
  ["hour", /^\s*(?:per\s+hour|an\s+hour|\/\s*h(?:ou)?r|p\/?h\b|ph\b|hourly)/i],
  ["day", /^\s*(?:per\s+day|a\s+day|\/\s*day|p\/?d\b|daily)/i],
  ["month", /^\s*(?:per\s+month|a\s+month|\/\s*month|pcm\b|p\/?m\b|monthly)/i],
  ["year", /^\s*(?:per\s+(?:annum|year)|a\s+year|\/\s*(?:year|yr|annum)|p\.?\s?a\.?(?![a-z])|annual)/i],
];

const NUMBER = String.raw`(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(k)?`;
// one amount, or a range like £28,000 - £32,000 or £28k to £32k:
const MONEY = new RegExp(String.raw`£\s?${NUMBER}(?:\s*(?:-|–|—|to)\s*£?\s?${NUMBER})?`, "gi");
// the same without the pound sign, only used on salary lines or short inputs:
const BARE_MONEY = new RegExp(
  String.raw`(?<![\d.,£])${NUMBER}(?:\s*(?:-|–|—|to)\s*${NUMBER})?(?![\d%])`,
  "gi"
);

const SALARY_LINE = /salary|pay|£|compensation|remuneration|per annum|rate/i;

// "30,000" and "30k" both become 30000:
function toNumber(digits, k) {
  if (!digits) return null;
  const value = Number(digits.replace(/,/g, ""));
  return k ? value * 1000 : value;
}

// reads the words after an amount to see if it's hourly, daily and so on:
function detectPeriod(after, amount) {
  for (const [period, pattern] of PERIOD_PATTERNS) {
    if (pattern.test(after)) return period;
  }
  // no words, so guess from the size of the number:
  if (amount < 100) return "hour";
  if (amount < 1000) return "day";
  return "year";
}

function buildSalary(match, text) {
  const [raw, minDigits, minK, maxDigits, maxK] = match;
  let min = toNumber(minDigits, minK);
  let max = toNumber(maxDigits, maxK);
  // "£28-32k" means the k belongs to both ends:
  if (max !== null && maxK && !minK && min < 1000) min *= 1000;
  if (max !== null && max < min) [min, max] = [max, min];

  const after = text.slice(match.index + raw.length, match.index + raw.length + 30);
  const period = detectPeriod(after, max ?? min);
  return {
    raw: raw.trim(),
    min,
    max,
    period,
    // we always use the lower end of a range, that's what sponsorship rules look at:
    annual: Math.round(min * MULTIPLIERS[period]),
  };
}

// a yearly figure under 5k or over 1m is almost certainly not the salary:
function isPlausible(salary) {
  return salary.min > 0 && salary.annual >= 5000 && salary.annual <= 1000000;
}

function findCandidates(text, pattern) {
  return [...text.matchAll(pattern)].map((match) => buildSalary(match, text)).filter(isPlausible);
}

function lineOf(text, raw) {
  const start = text.indexOf(raw);
  return text.slice(text.lastIndexOf("\n", start) + 1, text.indexOf("\n", start) + 1 || undefined);
}

/**
 * pulls the salary out of a job ad, or out of a short value the user typed.
 * returns null when there's no usable number (e.g. "competitive").
 */
export function parseSalary(text) {
  if (!text) return null;

  let candidates = findCandidates(text, MONEY);
  if (candidates.length === 0) {
    const isShort = text.trim().length <= 40;
    candidates = findCandidates(text, BARE_MONEY).filter(
      (salary) => isShort || SALARY_LINE.test(lineOf(text, salary.raw))
    );
  }
  if (candidates.length === 0) return null;

  // prefer an amount on a line that talks about salary over a bonus or a fee further down:
  const best = candidates.find((salary) => SALARY_LINE.test(lineOf(text, salary.raw).replace(/£/g, ""))) || candidates[0];

  return {
    ...best,
    proRata: /pro[\s-]?rata/i.test(text),
    partTime: /part[\s-]?time/i.test(text),
    assumption: ASSUMPTIONS[best.period],
  };
}

const ASSUMPTIONS = {
  hour: `Worked out as a yearly figure assuming ${HOURS_PER_WEEK} hours a week, ${WEEKS_PER_YEAR} weeks a year`,
  day: `Worked out as a yearly figure assuming 5 days a week, ${WEEKS_PER_YEAR} weeks a year`,
  month: "Worked out as a yearly figure from 12 monthly payments",
  year: null,
};

// true when the ad says something like "competitive salary" instead of a number:
export function saysCompetitive(text) {
  return /competitive|negotiable|depending on experience|\bdoe\b/i.test(text || "");
}
