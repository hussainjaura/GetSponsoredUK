import { buildCheckLink } from "../src/content/checkLink.js";

const siteUrl = "https://example.com";

test("puts the open job in the link and escapes it", () => {
  const link = new URL(buildCheckLink(siteUrl, { companyName: "Marks & Spencer", jobTitle: "C# Developer", salary: "£32,000 a year" }));

  expect(link.pathname).toBe("/check-job-ad");
  expect(link.hash).toBe("");
  expect(link.searchParams.get("company")).toBe("Marks & Spencer");
  expect(link.searchParams.get("title")).toBe("C# Developer");
  expect(link.searchParams.get("salary")).toBe("£32,000 a year");
});

test("leaves out anything the page didn't show", () => {
  expect(buildCheckLink(siteUrl, { companyName: "Monzo", jobTitle: "", salary: "" })).toBe(`${siteUrl}/check-job-ad?company=Monzo`);
});
