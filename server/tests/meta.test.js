import { jest } from "@jest/globals";
import { getMeta } from "../src/services/meta.service.js";

function fakeDb({ lastImport = null, threshold = null, occupation = null } = {}) {
  return {
    import: { findFirst: jest.fn(async () => lastImport) },
    threshold: { findFirst: jest.fn(async () => threshold) },
    occupation: { findFirst: jest.fn(async () => occupation) },
  };
}

describe("getMeta", () => {
  it("returns the latest import and rule dates as plain days", async () => {
    const db = fakeDb({
      lastImport: { importedAt: new Date("2026-12-03T11:33:17Z"), rowsImported: 141984, source: "https://example.gov.uk/register.csv" },
      threshold: { effectiveFrom: new Date("2026-10-08T08:09:34Z"), sourceUrl: "https://www.gov.uk/skilled-worker" },
      occupation: { effectiveFrom: new Date("2026-10-01T00:00:00Z"), sourceUrl: "https://www.gov.uk/occupations" },
    });

    const meta = await getMeta(db);

    expect(meta).toEqual({
      sponsors: { lastUpdated: "2026-12-03", rows: 141984, sourceUrl: "https://example.gov.uk/register.csv" },
      thresholds: { effectiveFrom: "2026-10-08", sourceUrl: "https://www.gov.uk/skilled-worker" },
      occupations: { effectiveFrom: "2026-10-01", sourceUrl: "https://www.gov.uk/occupations" },
    });
  });

  it("asks for the newest rows", async () => {
    const db = fakeDb();
    await getMeta(db);

    expect(db.import.findFirst).toHaveBeenCalledWith({ orderBy: { importedAt: "desc" } });
    expect(db.threshold.findFirst).toHaveBeenCalledWith({ orderBy: { effectiveFrom: "desc" } });
  });

  it("gives nulls before any import has run", async () => {
    const meta = await getMeta(fakeDb());

    expect(meta.sponsors).toEqual({ lastUpdated: null, rows: null, sourceUrl: null });
    expect(meta.thresholds.effectiveFrom).toBeNull();
    expect(meta.occupations.effectiveFrom).toBeNull();
  });
});
