import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import { searchSponsors, toSearchResult } from "../src/services/sponsorSearch.service.js";

const barclaysRow = {
  organisationName: "Barclays Bank UK PLC",
  townCity: "London",
  county: null,
  typeRatings: ["Worker (A rating)"],
  routes: ["Global Business Mobility: Senior or Specialist Worker", "Skilled Worker"],
  exact: false,
  startsWith: true,
  wordScore: 1,
  fullScore: 0.6,
};

describe("toSearchResult", () => {
  it("shapes a row and flags skilled worker sponsors", () => {
    expect(toSearchResult(barclaysRow)).toEqual({
      organisationName: "Barclays Bank UK PLC",
      townCity: "London",
      county: null,
      typeRatings: ["Worker (A rating)"],
      routes: ["Global Business Mobility: Senior or Specialist Worker", "Skilled Worker"],
      canSponsorSkilledWorker: true,
      score: 1,
      exactMatch: false,
    });
  });

  it("says no to skilled worker when the company only has other routes", () => {
    const row = { ...barclaysRow, routes: ["Creative Worker"], wordScore: 0.634, fullScore: 0.2 };
    const result = toSearchResult(row);
    expect(result.canSponsorSkilledWorker).toBe(false);
    expect(result.score).toBe(0.63);
  });

  it("copes with null arrays from the database", () => {
    const result = toSearchResult({ ...barclaysRow, routes: null, typeRatings: null });
    expect(result.routes).toEqual([]);
    expect(result.typeRatings).toEqual([]);
  });
});

describe("searchSponsors", () => {
  it("normalises the query before searching", async () => {
    const db = { $queryRaw: jest.fn(async () => [barclaysRow]) };

    const results = await searchSponsors("  Barclays Bank UK PLC ", db);

    // the tagged template passes values separately, so the query goes in as a parameter:
    const values = db.$queryRaw.mock.calls[0].slice(1);
    expect(values).toContain("barclays bank uk");
    expect(results).toHaveLength(1);
  });

  it("skips the database when the query is too short after normalising", async () => {
    const db = { $queryRaw: jest.fn() };

    expect(await searchSponsors("...", db)).toEqual([]);
    expect(await searchSponsors("a", db)).toEqual([]);
    expect(db.$queryRaw).not.toHaveBeenCalled();
  });
});

describe("GET /api/sponsors/search", () => {
  it("rejects a missing query", async () => {
    const res = await request(app).get("/api/sponsors/search");

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_QUERY");
  });

  it("rejects a one letter query", async () => {
    const res = await request(app).get("/api/sponsors/search?q=%20a%20");

    expect(res.status).toBe(400);
  });

  it("rejects a very long query", async () => {
    const res = await request(app).get(`/api/sponsors/search?q=${"a".repeat(101)}`);

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/too long/);
  });

  it("rejects a query sent twice as an array", async () => {
    const res = await request(app).get("/api/sponsors/search?q=ab&q=cd");

    expect(res.status).toBe(400);
  });
});
