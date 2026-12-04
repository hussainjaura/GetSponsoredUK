import { jest } from "@jest/globals";
import { runSalaryImport } from "../src/jobs/importSalaryRules.js";
import { PAGES } from "../src/services/immigrationRules.service.js";

const updatedAt = new Date("2026-10-08");
const row = (...cells) => `<tr>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`;

// builds an occupations page with n made up jobs in table 1:
function makeOccupations(n) {
  const rows = Array.from({ length: n }, (_, i) =>
    row(`${2000 + i} Job ${i}`, "• Some job", "£50,000", "£1", "£1", "£35,000", "Yes")
  );
  const emptyTables = ["1a", "3", "3a", "6"].map((name) => `<h2 id="table-${name}-x"></h2>`);
  return `<h2 id="table-1-x"></h2>${rows.join("")}${emptyTables.join("")}`;
}

function makeFetchPage(occupationCount) {
  const html = {
    [PAGES.occupations]: makeOccupations(occupationCount),
    [PAGES.skilledWorker]: ["A", "D", "E", "K"].map((option) => row(option, "£30,000")).join(""),
    [PAGES.salaryList]: "",
  };
  return async (slug) => ({ html: html[slug], updatedAt, url: `https://example.com/${slug}` });
}

function makeFakeDb() {
  const model = () => ({ deleteMany: jest.fn(), createMany: jest.fn() });
  return { threshold: model(), occupation: model(), $transaction: jest.fn() };
}

describe("runSalaryImport", () => {
  it("saves the rules with their source and date", async () => {
    const db = makeFakeDb();

    const result = await runSalaryImport({ db, fetchPage: makeFetchPage(400) });

    expect(result).toEqual({ thresholds: 4, occupations: 400 });
    expect(db.$transaction).toHaveBeenCalledTimes(1);
    expect(db.occupation.createMany.mock.calls[0][0].data[0]).toMatchObject({
      socCode: "2000",
      goingRate: 50000,
      newEntrantRate: 35000,
      effectiveFrom: updatedAt,
      sourceUrl: `https://example.com/${PAGES.occupations}`,
    });
  });

  it("keeps the old rules when the page looks wrong", async () => {
    const db = makeFakeDb();

    await expect(runSalaryImport({ db, fetchPage: makeFetchPage(5) })).rejects.toThrow(/not replacing/);
    expect(db.$transaction).not.toHaveBeenCalled();
  });
});
