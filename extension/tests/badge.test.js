/**
 * @jest-environment jsdom
 */
import { createBadge, renderBadge } from "../src/content/badge.js";

const siteUrl = "https://example.com";

function card(host) {
  return host.shadowRoot.querySelector(".card");
}

beforeEach(() => {
  document.body.replaceChildren();
});

test("shows the label, company and reason for a result", () => {
  const host = createBadge();
  renderBadge(
    host,
    { status: "green", label: "Licensed Skilled Worker sponsor", reason: "On the register.", companyName: "Monzo" },
    siteUrl,
  );

  expect(card(host).dataset.status).toBe("green");
  expect(card(host).textContent).toContain("Licensed Skilled Worker sponsor");
  expect(card(host).textContent).toContain("Monzo");
  expect(card(host).querySelector("a").href).toBe(`${siteUrl}/check-job-ad`);
});

test("puts company names in as plain text", () => {
  const host = createBadge();
  renderBadge(host, { status: "red", label: "Not on the sponsor register", reason: "", companyName: "Smith & Jones" }, siteUrl);

  expect(card(host).querySelector(".company").textContent).toBe("GetSponsoredUK · Smith & Jones");
  expect(card(host).querySelector(".company").children).toHaveLength(0);
});

test("re-rendering replaces the old result and hide removes the badge", () => {
  const host = createBadge();
  renderBadge(host, { status: "checking", label: "Checking", reason: "", companyName: "Monzo" }, siteUrl);
  renderBadge(host, { status: "amber", label: "Close match", reason: "Check it.", companyName: "Monzo" }, siteUrl);

  expect(card(host).textContent).not.toContain("Checking");
  card(host).querySelector("button").click();
  expect(document.querySelector("getsponsoreduk-badge")).toBeNull();
});
