import request from "supertest";
import app from "../src/app.js";
import { extractJobAd } from "../src/services/jobAdExtract.service.js";

const linkedInAd = `Graduate Software Engineer at Barclays
London, England, United Kingdom · Hybrid

About the job
We're looking for a graduate software engineer to join our payments team.
Salary: £32,000 - £36,000 per annum plus bonus.
Visa sponsorship is available for this role.`;

const labelledAd = `Job Title: Data Analyst
Company: Acme Analytics Ltd
Location: Manchester
Salary: £14.50 per hour, part-time, pro rata`;

const proseAd = `We are a fast growing fintech in Leeds.
Monzo is hiring a Junior Data Analyst to help our risk team.
Competitive salary and great benefits.`;

describe("extractJobAd", () => {
  it("reads a linkedin style ad", () => {
    expect(extractJobAd(linkedInAd)).toMatchObject({
      companyName: "Barclays",
      jobTitle: "Graduate Software Engineer",
      location: "London",
      salary: { min: 32000, max: 36000, annual: 32000 },
      salaryCompetitive: false,
    });
  });

  it("reads labelled fields", () => {
    const result = extractJobAd(labelledAd);
    expect(result).toMatchObject({
      companyName: "Acme Analytics Ltd",
      jobTitle: "Data Analyst",
      location: "Manchester",
      salary: { period: "hour", partTime: true, proRata: true },
    });
  });

  it("finds the company in a sentence and flags a hidden salary", () => {
    const result = extractJobAd(proseAd);
    expect(result.companyName).toBe("Monzo");
    expect(result.location).toBe("Leeds");
    expect(result.jobTitle).toBeNull();
    expect(result.salary).toBeNull();
    expect(result.salaryCompetitive).toBe(true);
  });

  it("skips about headings that aren't the company", () => {
    const ad = "Marketing Assistant\nAbout the role\nYou will help our team.\nAbout Ocado Group\nWe sell groceries online.";
    expect(extractJobAd(ad).companyName).toBe("Ocado Group");
  });

  it("doesn't take we or our client as the company name", () => {
    const ad = "Graduate Software Developer\nBarclays Execution Services Limited\nWe are looking for a graduate developer.";
    expect(extractJobAd(ad).companyName).toBe("Barclays Execution Services Limited");

    const recruiterAd = "Junior Data Analyst\nOur client is looking for a junior analyst in Leeds.";
    expect(extractJobAd(recruiterAd).companyName).toBeNull();
  });
});

describe("POST /api/check/job-ad", () => {
  it("returns the extracted fields", async () => {
    const res = await request(app).post("/api/check/job-ad").send({ text: linkedInAd });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ companyName: "Barclays", salary: { annual: 32000 } });
  });

  it("rejects missing or tiny text", async () => {
    const missing = await request(app).post("/api/check/job-ad").send({});
    const tiny = await request(app).post("/api/check/job-ad").send({ text: "hi" });
    expect(missing.status).toBe(400);
    expect(missing.body.error.code).toBe("INVALID_JOB_AD");
    expect(tiny.status).toBe(400);
  });
});
