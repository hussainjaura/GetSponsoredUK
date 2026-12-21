import { cleanCompanyName, pickSponsorStatus } from "../src/shared/sponsorMatch.js";

function sponsor(overrides = {}) {
  return {
    organisationName: "Barclays Bank UK PLC",
    townCity: "London",
    county: null,
    typeRatings: ["Worker (A rating)"],
    routes: ["Skilled Worker"],
    canSponsorSkilledWorker: true,
    score: 1,
    exactMatch: true,
    ...overrides,
  };
}

describe("cleanCompanyName", () => {
  test("drops the extra bits job sites add after the name", () => {
    expect(cleanCompanyName("Barclays · London, England")).toBe("Barclays");
    expect(cleanCompanyName("Deloitte (UK)")).toBe("Deloitte");
    expect(cleanCompanyName("  Monzo   Bank \n 4.1 rating")).toBe("Monzo Bank");
  });

  test("copes with missing names", () => {
    expect(cleanCompanyName(null)).toBe("");
    expect(cleanCompanyName("")).toBe("");
  });
});

describe("pickSponsorStatus", () => {
  test("green for an exact A rated skilled worker sponsor", () => {
    const result = pickSponsorStatus([sponsor()], "Barclays Bank UK PLC");
    expect(result.status).toBe("green");
    expect(result.sponsor.organisationName).toBe("Barclays Bank UK PLC");
  });

  test("red when nothing comes back", () => {
    const result = pickSponsorStatus([], "Tiny Startup");
    expect(result.status).toBe("red");
    expect(result.reason).toContain("Tiny Startup");
    expect(result.sponsor).toBeNull();
  });

  test("red when the best result is a weak fuzzy match", () => {
    const result = pickSponsorStatus([sponsor({ exactMatch: false, score: 0.3 })], "Barclay Farms");
    expect(result.status).toBe("red");
  });

  test("amber for a close but not exact name", () => {
    const result = pickSponsorStatus([sponsor({ exactMatch: false, score: 0.7 })], "Barclays");
    expect(result.status).toBe("amber");
    expect(result.label).toMatch(/close match/i);
  });

  test("amber when the company can't sponsor skilled workers", () => {
    const result = pickSponsorStatus(
      [sponsor({ routes: ["Global Business Mobility: Senior or Specialist Worker"], canSponsorSkilledWorker: false })],
      "Barclays Bank UK PLC",
    );
    expect(result.status).toBe("amber");
    expect(result.label).toMatch(/not for skilled worker/i);
  });

  test("amber for a b rated sponsor", () => {
    const result = pickSponsorStatus([sponsor({ typeRatings: ["Worker (B rating)"] })], "Barclays Bank UK PLC");
    expect(result.status).toBe("amber");
    expect(result.label).toMatch(/b rated/i);
  });
});
