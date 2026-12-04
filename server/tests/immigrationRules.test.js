import {
  parseOccupations,
  parseSalaryList,
  parseShortageList,
  parseThresholds,
} from "../src/services/immigrationRules.service.js";

// builds a table row from its cells:
const row = (...cells) => `<tr>${cells.map((c) => `<td>${c}</td>`).join("\n")}</tr>`;
const table = (name, ...rows) => `<h2 id="table-${name}-some-title">Table</h2><table>${rows.join("")}</table>`;

const thresholdsHtml = [
  row("A", "salary equals or exceeds both: <br> • £41,700 per year; and the going rate"),
  row("D", "• £33,400 per year"),
  row("E", "• £33,400 per year and 70% of the going rate"),
  row("K", "• £25,000 per year"),
].join("");

const shortageHtml = `
  <li>is only included on the Temporary Shortage List where:
    <li>a certificate of sponsorship issued before 31 December 2026.</li></li>
  <p><strong>Temporary Shortage List</strong></p>
  <ul>
    <li>3544 Data analysts</li>
    <li>3429 Design occupations – only the following job types:
      <ul><li>Set designers</li><li>Packaging designers</li></ul>
    </li>
  </ul>
  <li>SW 6.1B. next rule</li>`;

const salaryListHtml = [
  row("2142 Graphic and multimedia designers – all jobs", "Yes", "Yes", "Yes", "Yes", "31 December 2026"),
  row("1212 Managers in fishing – only “fishing boat masters”", "-", "Yes", "-", "-", "31 December 2026"),
].join("");

const rates = (full, entrant) => [`£${full}<br>(£20 per hour)`, "£1", "£1", `£${entrant}<br>(£17.13 per hour)`, "Yes"];

const occupationsHtml = [
  table("1", row("2134 Programmers &amp; developers", "• Software developers<br> • Games designers", ...rates("54,700", "38,300"))),
  table(
    "1a",
    row("3544 Data analysts", "• Data analysts", ...rates("34,900", "33,400")),
    row("1150 Managers in retail", "• Shop managers", ...rates("36,400", "33,400")),
    row("1212 Managers in fishing", "• Fisheries managers", ...rates("33,400", "33,400"))
  ),
  table(
    "3",
    row("2211 Generalist medical practitioners (England)", "2211", "• Doctor", "see pay scale", "nhs"),
    row("2211 Generalist medical practitioners (Wales)", "2211", "• Doctor", "see pay scale", "nhs")
  ),
  table("3a", row("6133 Dental nurses", "6143", "• Dental nurse", "see pay scale", "nhs")),
  table("6", row("<p>1112 Elected officers</p>", "• Councillor", "")),
].join("");

const until = new Date("2026-12-31T00:00:00Z");

describe("parseThresholds", () => {
  it("reads the amount for each points option we use", () => {
    expect(parseThresholds(thresholdsHtml)).toEqual([
      { name: "general_threshold", amount: 41700 },
      { name: "salary_list_threshold", amount: 33400 },
      { name: "new_entrant_threshold", amount: 33400 },
      { name: "health_education_threshold", amount: 25000 },
    ]);
  });

  it("throws when gov.uk changes the table", () => {
    expect(() => parseThresholds(row("A", "£41,700"))).toThrow(/new_entrant_threshold/);
  });
});

describe("shortage and salary lists", () => {
  it("reads the codes, end date and job limits on the shortage list", () => {
    const list = parseShortageList(shortageHtml);
    expect([...list.keys()]).toEqual(["3544", "3429"]);
    expect(list.get("3544")).toEqual({ until, note: null });
    expect(list.get("3429").note).toBe("only these jobs: Set designers, Packaging designers");
  });

  it("returns nothing when the shortage list has been removed", () => {
    expect(parseShortageList("<p>no list here</p>").size).toBe(0);
  });

  it("notes when the salary list only covers some jobs or nations", () => {
    const list = parseSalaryList(salaryListHtml);
    expect(list.get("2142")).toEqual({ until, note: null });
    expect(list.get("1212").note).toBe("only “fishing boat masters”; only in Scotland");
  });
});

describe("parseOccupations", () => {
  const occupations = parseOccupations(
    occupationsHtml,
    parseShortageList(shortageHtml),
    parseSalaryList(salaryListHtml)
  );
  const find = (code) => occupations.find((o) => o.socCode === code);

  it("reads titles and rates for graduate level jobs", () => {
    expect(find("2134")).toMatchObject({
      title: "Programmers & developers",
      relatedTitles: ["Software developers", "Games designers"],
      goingRate: 54700,
      newEntrantRate: 38300,
      eligible: true,
      eligibleUntil: null,
    });
  });

  it("only opens lower skilled jobs that are on a list, with an end date", () => {
    expect(find("3544")).toMatchObject({ eligible: true, eligibleUntil: until, eligibilityNote: null });
    expect(find("1212").eligibilityNote).toMatch(/fishing boat masters/);
    expect(find("1150").eligible).toBe(false);
  });

  it("has no single going rate for jobs on national pay scales", () => {
    expect(occupations.filter((o) => o.socCode === "2211")).toHaveLength(1);
    expect(find("2211")).toMatchObject({
      title: "Generalist medical practitioners",
      goingRate: null,
      nationalPayScale: true,
      eligible: true,
    });
    expect(find("6133").eligible).toBe(false);
  });

  it("marks the ineligible jobs", () => {
    expect(find("1112")).toMatchObject({ eligible: false, goingRate: null });
  });

  it("throws when a table is missing", () => {
    expect(() => parseOccupations("<p>empty</p>")).toThrow(/table 1 is missing/);
  });
});
