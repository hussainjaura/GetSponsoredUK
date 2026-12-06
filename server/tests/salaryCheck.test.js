import { compareSalary, latestThresholds, loadThresholds, salaryOptions } from "../src/services/salaryCheck.service.js";

const row = (name, amount, date = "2026-10-08") => ({ name, amount, effectiveFrom: new Date(date), sourceUrl: "x" });

const thresholds = latestThresholds([
  row("general_threshold", 41700),
  row("salary_list_threshold", 33400),
  row("new_entrant_threshold", 33400),
]);

const developer = { socCode: "2134", goingRate: 54700, newEntrantRate: 38300, salaryListUntil: null };
const now = new Date("2026-12-06T12:00:00Z");

describe("latestThresholds", () => {
  it("keeps the newest amount for each name", () => {
    const latest = latestThresholds([row("general_threshold", 38700, "2024-04-04"), row("general_threshold", 41700)]);
    expect(latest.general_threshold.amount).toBe(41700);
  });

  it("loads them from the database", async () => {
    const db = { threshold: { findMany: async () => [row("general_threshold", 41700)] } };
    expect((await loadThresholds(db)).general_threshold.amount).toBe(41700);
  });
});

describe("salaryOptions", () => {
  it("needs the higher of the threshold and the going rate", () => {
    const [standard] = salaryOptions(developer, thresholds, { now });
    expect(standard).toMatchObject({ option: "A", required: 54700 });
  });

  it("adds the new entrant option only when the person is one", () => {
    expect(salaryOptions(developer, thresholds, { now })).toHaveLength(1);
    const options = salaryOptions(developer, thresholds, { isNewEntrant: true, now });
    expect(options[1]).toMatchObject({ option: "E", goingRate: 38300, required: 38300 });
  });

  it("works out 70% of the going rate when the new entrant rate is missing", () => {
    const job = { ...developer, newEntrantRate: null };
    expect(salaryOptions(job, thresholds, { isNewEntrant: true, now })[1].goingRate).toBe(38290);
  });

  it("adds the salary list option until its end date", () => {
    const job = { ...developer, goingRate: 30000, salaryListUntil: "2026-12-31", salaryListNote: "only in Scotland" };
    const options = salaryOptions(job, thresholds, { now });
    expect(options[1]).toMatchObject({ option: "D", required: 33400, note: "only in Scotland" });
    expect(salaryOptions(job, thresholds, { now: new Date("2027-01-01") })).toHaveLength(1);
  });
});

describe("compareSalary", () => {
  it("passes a salary over the going rate", () => {
    const result = compareSalary(60000, developer, thresholds, { now });
    expect(result).toMatchObject({ status: "meets", shortfall: 0 });
    expect(result.best.option).toBe("A");
  });

  it("uses the new entrant option when that's the one that passes", () => {
    const result = compareSalary(40000, developer, thresholds, { isNewEntrant: true, now });
    expect(result.status).toBe("meets");
    expect(result.best.option).toBe("E");
  });

  it("calls a salary just under the line close", () => {
    const result = compareSalary(36000, developer, thresholds, { isNewEntrant: true, now });
    expect(result).toMatchObject({ status: "close", shortfall: 2300 });
  });

  it("calls a salary well under the line below", () => {
    expect(compareSalary(24000, developer, thresholds, { isNewEntrant: true, now }).status).toBe("below");
  });

  it("can't say anything without a salary or a job", () => {
    expect(compareSalary(null, developer, thresholds, { now }).status).toBe("unknown");
    expect(compareSalary(40000, null, thresholds, { now }).status).toBe("unknown");
  });

  it("flags jobs on national pay scales where the going rate isn't listed", () => {
    const nurse = { socCode: "2231", goingRate: null, newEntrantRate: null, nationalPayScale: true };
    const result = compareSalary(45000, nurse, thresholds, { now });
    expect(result.status).toBe("meets");
    expect(result.goingRateUnknown).toBe(true);
  });
});
