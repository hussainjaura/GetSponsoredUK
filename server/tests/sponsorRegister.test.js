import parseCsv from "../src/utils/parseCsv.js";
import { parseRegister, findCsvUrl } from "../src/services/sponsorRegister.service.js";

describe("parseCsv", () => {
  it("splits simple lines and fields", () => {
    expect(parseCsv("a,b,c\n1,2,3\n")).toEqual([
      ["a", "b", "c"],
      ["1", "2", "3"],
    ]);
  });

  it("handles quoted fields with commas and escaped quotes", () => {
    const text = '"""K"" Line Ltd",London\n"Smith, Jones & Co",Leeds';
    expect(parseCsv(text)).toEqual([
      ['"K" Line Ltd', "London"],
      ["Smith, Jones & Co", "Leeds"],
    ]);
  });

  it("handles windows line endings, a bom and blank lines", () => {
    expect(parseCsv("﻿a,b\r\n\r\n1,2\r\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("keeps newlines inside quotes and empty fields", () => {
    expect(parseCsv('"line one\nline two",,x')).toEqual([["line one\nline two", "", "x"]]);
  });
});

describe("parseRegister", () => {
  const header = "Organisation Name,Town/City,County,Type & Rating,Route\n";

  it("maps columns, trims spaces and adds the normalised name", () => {
    const csv =
      header +
      " Emerge Management & Communications Limited ,London ,Westminster ,Worker (A rating),Skilled Worker\n";
    expect(parseRegister(csv)).toEqual([
      {
        organisationName: "Emerge Management & Communications Limited",
        normalisedName: "emerge management and communications",
        townCity: "London",
        county: "Westminster",
        typeRating: "Worker (A rating)",
        route: "Skilled Worker",
      },
    ]);
  });

  it("turns empty values into null and skips rows with no name", () => {
    const csv = header + "ALT,Glasgow,,Worker (A rating),Skilled Worker\n,London,,,\n";
    const rows = parseRegister(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0].county).toBeNull();
  });

  it("keeps one row per route but drops exact duplicates", () => {
    const csv =
      header +
      "Acme Ltd,Leeds,,Worker (A rating),Skilled Worker\n" +
      "ACME LTD,Leeds,,Worker (A rating),Skilled Worker\n" +
      "Acme Ltd,Leeds,,Temporary Worker (A rating),Creative Worker\n";
    expect(parseRegister(csv)).toHaveLength(2);
  });

  it("throws if a column is missing", () => {
    expect(() => parseRegister("Organisation Name,Town/City\nAcme,Leeds\n")).toThrow(/missing columns/);
  });

  it("throws on an empty file", () => {
    expect(() => parseRegister("")).toThrow(/empty/);
  });
});

describe("findCsvUrl", () => {
  it("finds the csv attachment", () => {
    const page = {
      details: {
        attachments: [
          { url: "https://example.com/guide.pdf", content_type: "application/pdf" },
          { url: "https://example.com/register.csv", content_type: "text/csv" },
        ],
      },
    };
    expect(findCsvUrl(page)).toBe("https://example.com/register.csv");
  });

  it("returns null when there isn't one", () => {
    expect(findCsvUrl({ details: { attachments: [] } })).toBeNull();
    expect(findCsvUrl(null)).toBeNull();
  });
});
