import { jest } from "@jest/globals";
import { getMeta } from "../src/services/meta.service.js";

const rulesUrl = "https://www.gov.uk/skilled-worker";

function fakeDb({ lastImport = null, thresholds = [], occupation = null } = {}) {
  return {
    import: { findFirst: jest.fn(async () => lastImport) },
    threshold: { findMany: jest.fn(async () => thresholds) },
    occupation: { findFirst: jest.fn(async () => occupation) },
  };
}

describe("getMeta", () => {
  it("returns the latest import and rule dates as plain days", async () => {
    const db = fakeDb({
      lastImport: { importedAt: new Date("2026-12-03T11:33:17Z"), rowsImported: 141984, source: "https://example.gov.uk/register.csv" },
      thresholds: [
        { name: "general_threshold", amount: 41700, effectiveFrom: new Date("2026-10-08T08:09:34Z"), sourceUrl: rulesUrl },
        { name: "new_entrant_threshold", amount: 33400, effectiveFrom: new Date("2026-10-08T08:09:34Z"), sourceUrl: rulesUrl },
      ],
      occupation: { effectiveFrom: new Date("2026-10-01T00:00:00Z"), sourceUrl: "https://www.gov.uk/occupations" },
    });

    const meta = await getMeta(db);

    expect(meta).toEqual({
      sponsors: { lastUpdated: "2026-12-03", rows: 141984, sourceUrl: "https://example.gov.uk/register.csv" },
      thresholds: {
        effectiveFrom: "2026-10-08",
        sourceUrl: rulesUrl,
        amounts: { general_threshold: 41700, new_entrant_threshold: 33400 },
      },
      occupations: { effectiveFrom: "2026-10-01", sourceUrl: "https://www.gov.uk/occupations" },
    });
  });

  it("uses the newest amount when a threshold has changed", async () => {
    const db = fakeDb({
      thresholds: [
        { name: "general_threshold", amount: 38700, effectiveFrom: new Date("2024-04-04T00:00:00Z"), sourceUrl: rulesUrl },
        { name: "general_threshold", amount: 41700, effectiveFrom: new Date("2025-07-22T00:00:00Z"), sourceUrl: rulesUrl },
      ],
    });

    const meta = await getMeta(db);

    expect(meta.thresholds.amounts.general_threshold).toBe(41700);
    expect(meta.thresholds.effectiveFrom).toBe("2025-07-22");
  });

  it("asks for the newest import", async () => {
    const db = fakeDb();
    await getMeta(db);

    expect(db.import.findFirst).toHaveBeenCalledWith({ orderBy: { importedAt: "desc" } });
  });

  it("gives nulls before any import has run", async () => {
    const meta = await getMeta(fakeDb());

    expect(meta.sponsors).toEqual({ lastUpdated: null, rows: null, sourceUrl: null });
    expect(meta.thresholds).toEqual({ effectiveFrom: null, sourceUrl: null, amounts: {} });
    expect(meta.occupations.effectiveFrom).toBeNull();
  });
});
