// legal endings that don't help tell companies apart:
const LEGAL_SUFFIXES = new Set(["ltd", "limited", "plc", "llp", "lp", "llc", "inc", "cic"]);

// turns a company name into a simple form for matching, used by the importer and the search:
export default function normaliseName(name) {
  if (typeof name !== "string") {
    return "";
  }

  const cleaned = name
    .normalize("NFKD")
    // drops accents left over after normalize, e.g. é becomes e:
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    // apostrophes join the word back up, so mcdonald's becomes mcdonalds:
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  const words = cleaned.split(" ").filter(Boolean);

  if (words[0] === "the" && words.length > 1) {
    words.shift();
  }

  // strips legal endings from the end only, so "limited edition ltd" keeps its first word:
  while (words.length > 1 && LEGAL_SUFFIXES.has(words[words.length - 1])) {
    words.pop();
  }

  return words.join(" ");
}
