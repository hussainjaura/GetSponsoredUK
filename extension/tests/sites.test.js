/**
 * @jest-environment jsdom
 */
import { getSite, readCompanyName } from "../src/content/sites.js";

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
