import { decideVerdict, pickSponsorMatch } from "../src/services/verdict.service.js";

const barclays = {
  organisationName: "Barclays Bank UK PLC",
  typeRatings: ["Worker (A rating)"],
  routes: ["Skilled Worker"],
  canSponsorSkilledWorker: true,
  exactMatch: true,
};
const developer = {
  socCode: "2134",
  title: "Programmers and software development professionals",
  eligible: true,
  eligibleUntil: null,
  eligibilityNote: null,
  goingRate: 54700,
  newEntrantRate: 38300,
};
const salary = { annual: 60000, proRata: false, partTime: false };
const meets = { status: "meets", annual: 60000, shortfall: 0, best: { label: "Standard rate", required: 54700, note: null, goingRate: 54700 } };
const now = new Date("2026-12-06T12:00:00Z");

// a passing case we can tweak one part of at a time:
function verdictFor(changes = {}) {
  return decideVerdict({
    companyName: "Barclays",
    sponsorMatch: { status: "exact", sponsor: barclays },
    occupation: developer,
    salary,
    salaryComparison: meets,
    now,
    ...changes,
  });
}

const levels = (result) => result.reasons.map((reason) => reason.level);

describe("pickSponsorMatch", () => {
  it("tells apart no results, an exact match and a closest match", () => {
    expect(pickSponsorMatch([]).status).toBe("none");
    expect(pickSponsorMatch(null).status).toBe("unknown");
    expect(pickSponsorMatch([barclays]).status).toBe("exact");
    expect(pickSponsorMatch([{ ...barclays, exactMatch: false }]).status).toBe("closest");
  });
});

describe("decideVerdict", () => {
  it("says likely when the sponsor, job and salary all check out", () => {
    const result = verdictFor();
    expect(result.verdict).toBe("likely");
    expect(levels(result)).toEqual(["ok", "ok", "ok"]);
    expect(result.reasons[0].text).toBe("Barclays Bank UK PLC is a licensed Skilled Worker sponsor (A rating).");
    expect(result.reasons[2].text).toBe("£60,000 meets the £54,700 needed for this job (standard rate).");
  });

  it("says unlikely when the company isn't on the register", () => {
    const result = verdictFor({ sponsorMatch: { status: "none", sponsor: null } });
    expect(result.verdict).toBe("unlikely");
    expect(result.reasons[0].text).toContain("couldn't find “Barclays”");
  });

  it("says unlikely when the sponsor can't use the skilled worker route", () => {
    const sponsor = { ...barclays, canSponsorSkilledWorker: false, routes: ["Creative Worker"] };
    expect(verdictFor({ sponsorMatch: { status: "exact", sponsor } }).verdict).toBe("unlikely");
  });

  it("says unlikely when the job isn't eligible", () => {
    const result = verdictFor({ occupation: { ...developer, eligible: false } });
    expect(result.verdict).toBe("unlikely");
    expect(result.reasons[1].text).toContain("isn't on the list");
  });

  it("says unlikely when the salary is clearly too low and points to the new entrant rate", () => {
    const below = { ...meets, status: "below", annual: 30000, shortfall: 24700 };
    const result = verdictFor({ salaryComparison: below, salary: { ...salary, annual: 30000 } });
    expect(result.verdict).toBe("unlikely");
    expect(result.reasons.at(-1).text).toContain("new entrant going rate for this job is lower (£38,300)");
  });

  it("says check further for a closest match, a missing salary or no job code", () => {
    expect(verdictFor({ sponsorMatch: { status: "closest", sponsor: { ...barclays, exactMatch: false } } }).verdict).toBe("check");
    expect(verdictFor({ salary: null, salaryComparison: { status: "unknown" } }).verdict).toBe("check");
    expect(verdictFor({ occupation: null, salaryComparison: { status: "unknown" } }).verdict).toBe("check");
  });

  it("says check further for a b rated sponsor or a salary just under the line", () => {
    const bRated = { ...barclays, typeRatings: ["Worker (B rating)"] };
    expect(verdictFor({ sponsorMatch: { status: "exact", sponsor: bRated } }).verdict).toBe("check");
    expect(verdictFor({ salaryComparison: { ...meets, status: "close", annual: 52000, shortfall: 2700 } }).verdict).toBe("check");
  });

  it("flags temporary jobs, pro rata pay and salary list conditions", () => {
    const temporary = { ...developer, eligibleUntil: new Date("2026-12-31") };
    expect(verdictFor({ occupation: temporary }).reasons[2].text).toContain("31 December 2026");
    expect(verdictFor({ salary: { ...salary, proRata: true } }).verdict).toBe("check");
    const listed = { ...meets, best: { ...meets.best, note: "only in Scotland" } };
    expect(verdictFor({ salaryComparison: listed }).verdict).toBe("check");
  });

  it("says unlikely when the sponsor search failed but the job isn't eligible", () => {
    const result = verdictFor({ sponsorMatch: { status: "unknown", sponsor: null }, occupation: { ...developer, eligible: false } });
    expect(result.verdict).toBe("unlikely");
    expect(levels(result)[0]).toBe("warn");
  });
});
