import request from "supertest";
import app from "../src/app.js";
import {
  isEligible,
  rankOccupations,
  suggestOccupations,
  titleWords,
} from "../src/services/occupationSuggest.service.js";

const job = (socCode, title, relatedTitles, extra = {}) => ({
  socCode,
  title,
  relatedTitles,
  eligible: true,
  eligibleUntil: null,
  ...extra,
});

const until = new Date("2026-12-31T00:00:00Z");
const occupations = [
  job("2134", "Programmers and software development professionals", ["Software developers"]),
  job("3131", "IT operations technicians", ["Software technicians"]),
  job("3544", "Data analysts", ["Data analysts"], { eligibleUntil: until }),
  job("3571", "Human resources and industrial relations officers", ["Human resources officers"]),
  job("5434", "Chefs", ["Chefs"], { eligible: false }),
];

describe("titleWords", () => {
  it("drops seniority words and plurals", () => {
    expect(titleWords("Senior Data Analysts (London)")).toEqual(["data", "analyst"]);
  });

  it("keeps the words when they would all be dropped", () => {
    expect(titleWords("Assistant")).toEqual(["assistant"]);
  });
});

describe("rankOccupations", () => {
  it("puts an exact job title first", () => {
    const [best] = rankOccupations("Graduate Data Analyst", occupations);
    expect(best.occupation.socCode).toBe("3544");
    expect(best.score).toBe(1);
  });

  it("knows what job ads call common roles", () => {
    expect(rankOccupations("Software Engineer", occupations)[0].occupation.socCode).toBe("2134");
    expect(rankOccupations("Full-Stack Developer", occupations)[0].occupation.socCode).toBe("2134");
    expect(rankOccupations("HR Officer", occupations)[0].occupation.socCode).toBe("3571");
  });

  it("returns nothing when no job is close", () => {
    expect(rankOccupations("Astronaut", occupations)).toEqual([]);
  });
});

describe("eligibility dates", () => {
  it("closes a temporary job once its date has passed", () => {
    const analyst = occupations[2];
    expect(isEligible(analyst, new Date("2026-12-30T12:00:00Z"))).toBe(true);
    expect(isEligible(analyst, until)).toBe(false);
  });

  it("shows ineligible jobs as not eligible in suggestions", async () => {
    const db = { occupation: { findMany: async () => occupations } };
    const [chef] = await suggestOccupations("Chef", db);
    expect(chef).toMatchObject({ socCode: "5434", eligible: false, matchedTitle: "Chefs" });
  });
});

describe("GET /api/occupations/suggest", () => {
  it("rejects a missing or very long title", async () => {
    const missing = await request(app).get("/api/occupations/suggest");
    const long = await request(app).get(`/api/occupations/suggest?title=${"a".repeat(101)}`);

    expect(missing.status).toBe(400);
    expect(missing.body.error.code).toBe("INVALID_TITLE");
    expect(long.status).toBe(400);
  });
});
