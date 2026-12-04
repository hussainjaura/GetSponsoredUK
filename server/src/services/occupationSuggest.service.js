import prisma from "../config/prisma.js";

const MAX_SUGGESTIONS = 5;
const MIN_SCORE = 0.25;

// words that say nothing about what the job is:
const IGNORED_WORDS = new Set(
  (
    "a an and or of the in for to with at not elsewhere classified other related " +
    "junior senior graduate trainee lead principal assistant intern placement entry level " +
    "i ii iii london uk remote hybrid full part time permanent"
  ).split(" ")
);

// what job ads call a role, mapped to what the official list calls it:
const ALIASES = [
  [/\bsoftware engineer/g, "software developer"],
  [/\b(front ?end|back ?end|full ?stack|web|mobile|app) (developer|engineer)/g, "software developer"],
  [/\bhr\b/g, "human resources"],
  [/\baudit\b/g, "auditor"],
];

function applyAliases(jobTitle) {
  const tidy = jobTitle.toLowerCase().replace(/-/g, " ");
  return ALIASES.reduce((text, [pattern, official]) => text.replace(pattern, official), tidy);
}

// "Senior Software Engineers" becomes ["software", "engineer"]:
export function titleWords(title) {
  const words = title.toLowerCase().match(/[a-z]+/g) || [];
  const useful = words.filter((word) => !IGNORED_WORDS.has(word));
  // "assistant" on its own is still better than nothing:
  const kept = useful.length > 0 ? useful : words;
  return [...new Set(kept.map((word) => (word.length > 4 ? word.replace(/(ing|s)$/, "") : word)))];
}

// rare words like "software" should count for more than common ones like "manager":
function makeWordWeights(titles) {
  const counts = new Map();
  for (const words of titles) {
    for (const word of words) counts.set(word, (counts.get(word) || 0) + 1);
  }
  return (word) => Math.log(1 + titles.length / (counts.get(word) || 1));
}

// 1 means the same words, 0 means nothing in common:
function scoreTitle(queryWords, words, weight) {
  const total = (list) => list.reduce((sum, word) => sum + weight(word), 0);
  const shared = words.filter((word) => queryWords.includes(word));
  return (2 * total(shared)) / (total(queryWords) + total(words) || 1);
}

// ranks the occupations by their best matching job title:
export function rankOccupations(jobTitle, occupations, limit = MAX_SUGGESTIONS) {
  const queryWords = titleWords(applyAliases(jobTitle));
  const prepared = occupations.map((occupation) => ({
    occupation,
    titles: [occupation.title, ...occupation.relatedTitles].map((title) => ({ title, words: titleWords(title) })),
  }));
  const weight = makeWordWeights(prepared.flatMap(({ titles }) => titles.map((t) => t.words)));

  return prepared
    .map(({ occupation, titles }) => {
      const scored = titles.map(({ title, words }) => ({ title, score: scoreTitle(queryWords, words, weight) }));
      const best = scored.reduce((a, b) => (b.score > a.score ? b : a));
      return { occupation, matchedTitle: best.title, score: Math.round(best.score * 100) / 100 };
    })
    .filter((match) => match.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

// a job on a temporary list stops being eligible once its date has passed:
export function isEligible(occupation, now = new Date()) {
  return occupation.eligible && (!occupation.eligibleUntil || now < occupation.eligibleUntil);
}

export async function suggestOccupations(jobTitle, db = prisma, now = new Date()) {
  const occupations = await db.occupation.findMany();
  return rankOccupations(jobTitle, occupations).map(({ occupation, matchedTitle, score }) => ({
    socCode: occupation.socCode,
    title: occupation.title,
    matchedTitle,
    score,
    eligible: isEligible(occupation, now),
    eligibleUntil: occupation.eligibleUntil,
    eligibilityNote: occupation.eligibilityNote,
    goingRate: occupation.goingRate,
    newEntrantRate: occupation.newEntrantRate,
    nationalPayScale: occupation.nationalPayScale,
  }));
}
