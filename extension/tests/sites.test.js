/**
 * @jest-environment jsdom
 */
import { getSite, readCompanyName, readJobCards, readJobTitle, readSalary } from "../src/content/sites.js";

// builds a small page: each item is [tag, attributes, text, children]:
function build([tag, attrs = {}, text = "", children = []]) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
  el.textContent = text;
  children.forEach((child) => el.append(build(child)));
  return el;
}

function setPage(...items) {
  document.body.replaceChildren(...items.map(build));
}

describe("getSite", () => {
  test("knows linkedin and indeed, including country subdomains", () => {
    expect(getSite("www.linkedin.com").name).toBe("linkedin");
    expect(getSite("uk.indeed.com").name).toBe("indeed");
    expect(getSite("indeed.com").name).toBe("indeed");
  });

  test("ignores other sites and lookalike domains", () => {
    expect(getSite("www.google.com")).toBeNull();
    expect(getSite("notlinkedin.com")).toBeNull();
    expect(getSite("linkedin.com.evil.io")).toBeNull();
  });
});

describe("readCompanyName", () => {
  test("reads the company from the linkedin job top card", () => {
    setPage(["div", { class: "job-details-jobs-unified-top-card__company-name" }, "", [["a", { href: "/company/monzo" }, "  Monzo  "]]]);
    expect(readCompanyName(getSite("www.linkedin.com"))).toBe("Monzo");
  });

  test("reads the company from the logged out linkedin page", () => {
    setPage(["a", { class: "topcard__org-name-link" }, "Barclays"]);
    expect(readCompanyName(getSite("uk.linkedin.com"))).toBe("Barclays");
  });

  test("reads the company from the indeed header", () => {
    setPage(["div", { "data-testid": "inlineHeader-companyName" }, "", [["span", {}, "", [["a", {}, "NHS Scotland"]]]]]);
    expect(readCompanyName(getSite("uk.indeed.com"))).toBe("NHS Scotland");
  });

  test("returns an empty string when no job is open", () => {
    setPage(["main", {}, "", [["h1", {}, "Jobs for you"]]]);
    expect(readCompanyName(getSite("www.linkedin.com"))).toBe("");
  });
});

describe("readJobTitle", () => {
  test("reads the title on linkedin", () => {
    setPage(["div", { class: "job-details-jobs-unified-top-card__job-title" }, "", [["h1", {}, "\n Data Analyst "]]]);
    expect(readJobTitle(getSite("www.linkedin.com"))).toBe("Data Analyst");
  });

  test("drops the job post ending on indeed", () => {
    setPage(["h2", { "data-testid": "jobsearch-JobInfoHeader-title" }, "", [["span", {}, "Staff Nurse - Nights"], ["span", {}, " - job post"]]]);
    expect(readJobTitle(getSite("uk.indeed.com"))).toBe("Staff Nurse - Nights");
  });
});

describe("readSalary", () => {
  test("skips the other pills on linkedin", () => {
    const pill = { class: "job-details-preferences-and-skills__pill" };
    setPage(["span", pill, "Remote"], ["span", pill, "£30K/yr - £35K/yr"], ["span", pill, "Full-time"]);
    expect(readSalary(getSite("www.linkedin.com"))).toBe("£30K/yr - £35K/yr");
  });

  test("reads just the salary on indeed, not the job type after it", () => {
    setPage(["div", { id: "salaryInfoAndJobType" }, "", [["span", {}, "£15.50 an hour"], ["span", {}, " - Permanent"]]]);
    expect(readSalary(getSite("uk.indeed.com"))).toBe("£15.50 an hour");
  });

  test("is empty when the job has no salary", () => {
    setPage(["div", { id: "salaryInfoAndJobType" }, "", [["span", {}, "Permanent"]]]);
    expect(readSalary(getSite("uk.indeed.com"))).toBe("");
  });
});

describe("readJobCards", () => {
  test("finds every company in the public linkedin job list", () => {
    setPage(
      ["h4", { class: "base-search-card__subtitle" }, "", [["a", {}, "\n  Admiral Money \n"]]],
      ["h4", { class: "base-search-card__subtitle" }, "", [["a", {}, "JPMorganChase"]]],
    );
    const names = readJobCards(getSite("www.linkedin.com")).map((card) => card.companyName);
    expect(names).toEqual(["Admiral Money", "JPMorganChase"]);
  });

  test("finds companies in the indeed list and skips empty ones", () => {
    setPage(["span", { "data-testid": "company-name" }, "NHS Scotland"], ["span", { "data-testid": "company-name" }]);
    const names = readJobCards(getSite("uk.indeed.com")).map((card) => card.companyName);
    expect(names).toEqual(["NHS Scotland"]);
  });

  test("returns nothing when there is no list", () => {
    setPage(["h1", {}, "Your profile"]);
    expect(readJobCards(getSite("www.linkedin.com"))).toEqual([]);
  });
});
