import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import { checkVerdict } from "../src/services/verdictCheck.service.js";

const developer = {
  socCode: "2134",
  title: "Programmers and software development professionals",
  relatedTitles: ["Software developers"],
  eligible: true,
  eligibleUntil: null,
  eligibilityNote: null,
  goingRate: 54700,
  newEntrantRate: 38300,
  nationalPayScale: false,
  salaryListUntil: null,
  sourceUrl: "https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-skilled-occupations",
};
const barclaysRow = {
  organisationName: "Barclays Bank UK PLC",
  townCity: "London",
  county: null,
  typeRatings: ["Worker (A rating)"],
  routes: ["Skilled Worker"],
  exact: true,
  wordScore: 1,
  fullScore: 1,
};
const threshold = (name, amount) => ({ name, amount, effectiveFrom: new Date("2026-10-08"), sourceUrl: "x" });

// a fake prisma client with just the calls the check makes:
function fakeDb({ sponsors = [barclaysRow], failSearch = false } = {}) {
  return {
    $queryRaw: jest.fn(async () => {
      if (failSearch) throw new Error("db down");
      return sponsors;
    }),
    occupation: {
      findMany: async () => [developer],
      findUnique: async ({ where }) => (where.socCode === developer.socCode ? developer : null),
    },
    threshold: {
      findMany: async () => [threshold("general_threshold", 41700), threshold("new_entrant_threshold", 33400)],
    },
  };
}

const input = { companyName: "Barclays Bank UK PLC", jobTitle: "Software Developer", salary: "£40,000", socCode: null, isNewEntrant: true };

describe("checkVerdict", () => {
  it("guesses the job code from the title and passes a new entrant salary", async () => {
    const result = await checkVerdict(input, fakeDb());
    expect(result.verdict).toBe("likely");
    expect(result.occupation.socCode).toBe("2134");
    expect(result.salaryComparison.best.option).toBe("E");
    expect(result.sponsor.organisationName).toBe("Barclays Bank UK PLC");
  });

  it("uses the job code the user picked", async () => {
    const result = await checkVerdict({ ...input, jobTitle: "Wizard", socCode: "2134" }, fakeDb());
    expect(result.occupation.socCode).toBe("2134");
  });

  it("says unlikely for the same salary when the person isn't a new entrant", async () => {
    const result = await checkVerdict({ ...input, isNewEntrant: false }, fakeDb());
    expect(result.verdict).toBe("unlikely");
  });

  it("still answers when the sponsor search fails", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const result = await checkVerdict(input, fakeDb({ failSearch: true }));
    expect(result.verdict).toBe("check");
    expect(result.sponsor).toBeNull();
    console.error.mockRestore();
  });

  it("says check further when the salary and job title are missing", async () => {
    const result = await checkVerdict({ ...input, jobTitle: "", salary: "" }, fakeDb());
    expect(result.verdict).toBe("check");
    expect(result.occupation).toBeNull();
    expect(result.salary).toBeNull();
  });
});

describe("POST /api/check/verdict", () => {
  it("rejects a missing company name", async () => {
    const res = await request(app).post("/api/check/verdict").send({ jobTitle: "Developer" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_VERDICT_INPUT");
  });

  it("rejects a bad job code and a non boolean new entrant answer", async () => {
    const badCode = await request(app).post("/api/check/verdict").send({ companyName: "Barclays", socCode: "21" });
    const badFlag = await request(app).post("/api/check/verdict").send({ companyName: "Barclays", isNewEntrant: "yes" });
    expect(badCode.status).toBe(400);
    expect(badFlag.status).toBe(400);
  });
});
