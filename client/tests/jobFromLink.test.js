import { jobFromLink } from "../src/utils/jobFromLink.js";

test("fills the form fields from the link", () => {
  const params = new URLSearchParams({ company: "Marks & Spencer", title: "Data Analyst", salary: "£32,000 a year", location: "Leeds" });

  expect(jobFromLink(params)).toEqual({
    companyName: "Marks & Spencer",
    jobTitle: "Data Analyst",
    salary: "£32,000 a year",
    location: "Leeds",
  });
});

test("leaves missing parts empty so the user can fill them in", () => {
  expect(jobFromLink(new URLSearchParams("company=Monzo"))).toEqual({
    companyName: "Monzo",
    jobTitle: "",
    salary: "",
    location: "",
  });
});

test("ignores links without a company or job title", () => {
  expect(jobFromLink(new URLSearchParams(""))).toBeNull();
  expect(jobFromLink(new URLSearchParams("company=%20&salary=30000"))).toBeNull();
});

test("tidies spaces and cuts very long values to what the form allows", () => {
  const job = jobFromLink(new URLSearchParams({ company: "  Monzo \n Bank ", title: "a".repeat(300) }));

  expect(job.companyName).toBe("Monzo Bank");
  expect(job.jobTitle).toHaveLength(100);
});
