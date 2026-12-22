import { jest } from "@jest/globals";
import { lookupSponsor, lookupWithCache } from "../src/shared/sponsorApi.js";

const apiUrl = "https://api.example.com";

function okFetch(results) {
  return jest.fn().mockResolvedValue({ ok: true, json: async () => ({ results }) });
}

function memoryStore() {
  const data = {};
  return {
    data,
    get: async (key) => (key in data ? { [key]: data[key] } : {}),
    set: async (items) => Object.assign(data, items),
  };
}

const barclays = {
  organisationName: "Barclays Bank UK PLC",
  typeRatings: ["Worker (A rating)"],
  canSponsorSkilledWorker: true,
  score: 1,
  exactMatch: true,
};

describe("lookupSponsor", () => {
  test("calls the search route with the cleaned name", async () => {
    const fetchFn = okFetch([barclays]);
    const result = await lookupSponsor("Barclays Bank UK PLC · London", { apiUrl, fetchFn });

    expect(fetchFn).toHaveBeenCalledWith(`${apiUrl}/api/sponsors/search?q=Barclays%20Bank%20UK%20PLC`);
    expect(result.status).toBe("green");
    expect(result.companyName).toBe("Barclays Bank UK PLC");
  });

  test("skips the api when there is no usable name", async () => {
    const fetchFn = okFetch([]);
    const result = await lookupSponsor(" ", { apiUrl, fetchFn });

    expect(fetchFn).not.toHaveBeenCalled();
    expect(result.status).toBe("unknown");
  });

  test("answers unknown instead of throwing when the api fails", async () => {
    const fetchFn = jest.fn().mockResolvedValue({ ok: false, status: 429 });
    const result = await lookupSponsor("Barclays", { apiUrl, fetchFn });
    expect(result.status).toBe("unknown");

    const offline = jest.fn().mockRejectedValue(new Error("offline"));
    expect((await lookupSponsor("Barclays", { apiUrl, fetchFn: offline })).status).toBe("unknown");
  });
});

describe("lookupWithCache", () => {
  test("reuses a saved answer until it expires", async () => {
    const fetchFn = okFetch([barclays]);
    const store = memoryStore();
    let time = 1000;
    const options = { apiUrl, fetchFn, store, cacheMs: 500, now: () => time };

    await lookupWithCache("Barclays Bank UK PLC", options);
    const saved = await lookupWithCache("barclays bank uk plc", options);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(saved).toMatchObject({ status: "green", fromCache: true });

    time = 2000;
    await lookupWithCache("Barclays Bank UK PLC", options);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  test("doesn't cache failed lookups", async () => {
    const fetchFn = jest.fn().mockRejectedValue(new Error("offline"));
    const store = memoryStore();

    await lookupWithCache("Barclays", { apiUrl, fetchFn, store, cacheMs: 500 });
    expect(Object.keys(store.data)).toHaveLength(0);
  });
});
