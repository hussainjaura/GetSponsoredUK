import { parseSalary, saysCompetitive } from "./salaryParser.service.js";

const MAX_FIELD_LENGTH = 100;

// about headings and sentence starts like "we are hiring" or "our client is looking for" that aren't the company:
const NOT_A_COMPANY =
  /^(the\s+)?(role|job|position|you|us|team|opportunity|this|company|what|benefits|we|our|they|their|i|my|your|client)\b/i;

const UK_PLACES = [
  "London", "Manchester", "Birmingham", "Leeds", "Glasgow", "Edinburgh", "Liverpool", "Bristol",
  "Sheffield", "Newcastle", "Nottingham", "Leicester", "Cardiff", "Belfast", "Cambridge", "Oxford",
  "Reading", "Coventry", "Southampton", "Brighton", "Milton Keynes", "Aberdeen", "Swansea", "York",
  "Bath", "Exeter", "Norwich", "Derby", "Plymouth", "Portsmouth", "Sunderland", "Dundee", "Remote",
];
// a run of capitalised words on one line, like "Ocado Group" or "Marks & Spencer":
const NAME = String.raw`[A-Z][\w&']*(?:[ \t]+(?:[A-Z][\w&']*|&))*`;

const PLACE_PATTERN = new RegExp(String.raw`\b(${UK_PLACES.join("|")})\b`);

// "Company: Barclays" style labels that some job boards include:
function labelled(text, labels) {
  const pattern = new RegExp(String.raw`^\s*(?:${labels})\s*[:\-–]\s*(.+)$`, "im");
  return text.match(pattern)?.[1];
}

// trims stray punctuation and drops anything too long to be a name:
function tidy(value) {
  if (!value) return null;
  const cleaned = value.replace(/\s+/g, " ").replace(/^[\s"'“”•·|-]+|[\s"'“”•·|,.:;-]+$/g, "");
  return cleaned.length >= 2 && cleaned.length <= MAX_FIELD_LENGTH ? cleaned : null;
}

function firstLines(text, count) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, count);
}

// linkedin and indeed pastes often start with "Job Title at Company" or "Job Title - Company":
function splitHeadline(text) {
  const [first = ""] = firstLines(text, 1);
  const match = first.match(/^(.{3,80}?)\s+(?:at|@|-|–|—|\|)\s+(.{2,80})$/i);
  return match ? { jobTitle: match[1], companyName: match[2] } : { jobTitle: null, companyName: null };
}

export function extractCompanyName(text) {
  const headline = splitHeadline(text).companyName;
  const candidates = [
    labelled(text, "company|company name|employer|organisation|organization|hiring company"),
    headline,
    // there can be a few "about ..." headings, like "about the role" then "about ocado":
    ...[...text.matchAll(/^about\s+(.{2,80})$/gim)].map((match) => match[1]),
    text.match(new RegExp(String.raw`(${NAME})\s+(?:is|are)\s+(?:hiring|looking for|seeking|recruiting)\b`))?.[1],
    text.match(new RegExp(String.raw`\b(?:join|work for|working for|working at)\s+(${NAME})`))?.[1],
    text.match(new RegExp(String.raw`\b(${NAME}[ \t]+(?:Ltd|Limited|PLC|plc|LLP|Group))\b`))?.[1],
  ];
  return candidates.map(tidy).find((name) => name && !NOT_A_COMPANY.test(name)) || null;
}

export function extractJobTitle(text) {
  const fromLabel = labelled(text, "job title|position|role|title|vacancy");
  if (fromLabel) return tidy(fromLabel);

  const fromHeadline = splitHeadline(text).jobTitle;
  if (fromHeadline) return tidy(fromHeadline);

  // otherwise the first short line that doesn't read like a sentence:
  const [first = ""] = firstLines(text, 1);
  const looksLikeTitle = first.split(/\s+/).length <= 10 && !/[.!?]$/.test(first) && !/£/.test(first);
  return looksLikeTitle ? tidy(first) : null;
}

export function extractLocation(text) {
  const fromLabel = labelled(text, "location|job location|work location|office|based");
  if (fromLabel) return tidy(fromLabel);

  const basedIn = text.match(/\b(?:based in|located in|office in)\s+([A-Z][\w'-]*(?:\s+[A-Z][\w'-]*){0,2})/);
  if (basedIn) return tidy(basedIn[1]);

  return text.match(PLACE_PATTERN)?.[1] || null;
}

/**
 * turns a pasted job ad into the fields we need for the check.
 * anything we can't find comes back as null so the user can fill it in.
 */
export function extractJobAd(text) {
  const salary = parseSalary(text);
  return {
    companyName: extractCompanyName(text),
    jobTitle: extractJobTitle(text),
    location: extractLocation(text),
    salary,
    salaryCompetitive: !salary && saysCompetitive(text),
  };
}
