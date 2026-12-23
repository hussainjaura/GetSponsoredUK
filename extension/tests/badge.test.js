/**
 * @jest-environment jsdom
 */
import { createBadge, renderBadge, setCheckLink } from "../src/content/badge.js";

const checkLink = "https://example.com/check-job-ad?company=Monzo";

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
    checkLink,
  );

  expect(card(host).dataset.status).toBe("green");
  expect(card(host).textContent).toContain("Licensed Skilled Worker sponsor");
  expect(card(host).textContent).toContain("Monzo");
  expect(card(host).querySelector("a").href).toBe(checkLink);
});

test("puts company names in as plain text", () => {
  const host = createBadge();
  renderBadge(host, { status: "red", label: "Not on the sponsor register", reason: "", companyName: "Smith & Jones" }, checkLink);

  expect(card(host).querySelector(".company").textContent).toBe("GetSponsoredUK · Smith & Jones");
  expect(card(host).querySelector(".company").children).toHaveLength(0);
});

test("re-rendering replaces the old result and hide removes the badge", () => {
  const host = createBadge();
  renderBadge(host, { status: "checking", label: "Checking", reason: "", companyName: "Monzo" }, checkLink);
  renderBadge(host, { status: "amber", label: "Close match", reason: "Check it.", companyName: "Monzo" }, checkLink);

  expect(card(host).textContent).not.toContain("Checking");
  card(host).querySelector("button").click();
  expect(document.querySelector("getsponsoreduk-badge")).toBeNull();
});

test("the check link can change without redrawing the badge", () => {
  const host = createBadge();
  renderBadge(host, { status: "green", label: "Licensed", reason: "", companyName: "Monzo" }, checkLink);
  setCheckLink(host, `${checkLink}&title=Engineer`);

  expect(card(host).querySelector("a").href).toBe(`${checkLink}&title=Engineer`);
  expect(card(host).textContent).toContain("Licensed");
});
