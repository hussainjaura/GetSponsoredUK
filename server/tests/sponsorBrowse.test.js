import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import { browseSponsors, tidyTown } from "../src/services/sponsorBrowse.service.js";

const row = {
  organisationName: "Leeds Software Ltd",
  townCity: "LEEDS",
  county: null,
  sortName: "leeds software",
  typeRatings: ["Worker (A rating)"],
  routes: ["Skilled Worker"],
};

// answers the count query and the list query like postgres would:
function fakeDb(total, rows) {
  return {
    $queryRaw: jest.fn(async (strings) => (strings.join("").includes("COUNT(*)") ? [{ total }] : rows)),
  };
}

// the list query is the one with a limit, its values are the shared filter, page size and offset:
function listCall(db) {
  return db.$queryRaw.mock.calls.find(([strings]) => strings.join("").includes("LIMIT"));
}

describe("tidyTown", () => {
  it("ignores case, extra spaces and stray punctuation", () => {
    expect(tidyTown("  LONDON, ")).toBe("london");
    expect(tidyTown("Milton   Keynes.")).toBe("milton keynes");
    expect(tidyTown("Stoke-on-Trent")).toBe("stoke-on-trent");
  });
});

describe("browseSponsors", () => {
  it("returns the companies with the page count", async () => {
    const data = await browseSponsors({ town: "Leeds" }, fakeDb(41, [row]));

    expect(data).toMatchObject({ page: 1, total: 41, totalPages: 3 });
    expect(data.results).toEqual([
      {
        organisationName: "Leeds Software Ltd",
        townCity: "LEEDS",
        county: null,
        typeRatings: ["Worker (A rating)"],
        routes: ["Skilled Worker"],
        canSponsorSkilledWorker: true,
      },
    ]);
  });

  it("passes the town and word as parameters and skips to the right page", async () => {
    const db = fakeDb(60, []);
    await browseSponsors({ town: "Leeds", word: "100% Software", page: 3 }, db);

    const [, companies, limit, offset] = listCall(db);
    expect(companies.values).toEqual(["leeds", "%100 software%"]);
    expect([limit, offset]).toEqual([20, 40]);
  });

  it("leaves the name filter out when there is no word", async () => {
    const db = fakeDb(0, []);
    const data = await browseSponsors({ town: "Leeds" }, db);

    expect(listCall(db)[1].values).toEqual(["leeds"]);
    expect(data).toMatchObject({ total: 0, totalPages: 0, results: [] });
  });
});

describe("GET /api/sponsors/browse", () => {
  it.each([
    ["no town", ""],
    ["a town that is only punctuation", "?town=,,,"],
    ["a very long town", `?town=${"a".repeat(101)}`],
    ["a town sent twice", "?town=leeds&town=york"],
    ["a word sent twice", "?town=leeds&word=a&word=b"],
    ["page zero", "?town=leeds&page=0"],
    ["a page that isn't a number", "?town=leeds&page=two"],
  ])("rejects %s", async (_, query) => {
    const res = await request(app).get(`/api/sponsors/browse${query}`);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_QUERY");
  });
});
