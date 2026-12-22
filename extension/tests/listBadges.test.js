/**
 * @jest-environment jsdom
 */
import { jest } from "@jest/globals";
import { createListBadges } from "../src/content/listBadges.js";
import { getSite } from "../src/content/sites.js";

const site = getSite("uk.indeed.com");
let scrollTo;

// jsdom has no IntersectionObserver, so the test decides what is on screen:
function makeObserver(callback) {
  const watched = new Set();
  scrollTo = (target) => {
    if (watched.has(target)) {
      callback([{ target, isIntersecting: true }]);
    }
  };
  return { observe: (el) => watched.add(el), unobserve: (el) => watched.delete(el) };
}

function addJob(companyName) {
  const nameEl = document.createElement("span");
  nameEl.dataset.testid = "company-name";
  nameEl.textContent = companyName;
  const card = document.createElement("div");
  card.append(nameEl);
  document.body.append(card);
  return nameEl;
}

function pillOf(nameEl) {
  return nameEl.parentElement.querySelector("getsponsoreduk-pill")?.shadowRoot.querySelector(".pill");
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  document.body.replaceChildren();
});

test("only looks up a job once it is scrolled into view", async () => {
  const lookup = jest.fn().mockResolvedValue({ status: "green", label: "Licensed", reason: "On the register." });
  const nameEl = addJob("Monzo");
  const refresh = createListBadges({ site, lookup, makeObserver });

  refresh();
  expect(lookup).not.toHaveBeenCalled();

  scrollTo(nameEl);
  expect(pillOf(nameEl).dataset.status).toBe("checking");
  await settle();
  expect(pillOf(nameEl).textContent).toBe("Sponsor");
  expect(pillOf(nameEl).title).toBe("Licensed. On the register.");
});

test("refreshing again doesn't add a second badge, even when the check failed", async () => {
  const lookup = jest.fn().mockResolvedValue({ status: "unknown", label: "Couldn't check right now" });
  const nameEl = addJob("Monzo");
  const refresh = createListBadges({ site, lookup, makeObserver });

  refresh();
  scrollTo(nameEl);
  await settle();
  refresh();
  scrollTo(nameEl);

  expect(lookup).toHaveBeenCalledTimes(1);
  expect(document.querySelectorAll("getsponsoreduk-pill")).toHaveLength(1);
});

test("replaces the badge when the card is reused, and ignores the late old answer", async () => {
  const answers = {};
  const lookup = jest.fn((name) => new Promise((resolve) => (answers[name] = resolve)));
  const nameEl = addJob("Monzo");
  const refresh = createListBadges({ site, lookup, makeObserver });

  refresh();
  scrollTo(nameEl);
  nameEl.textContent = "Barclays";
  refresh();
  scrollTo(nameEl);

  answers.Barclays({ status: "red" });
  answers.Monzo({ status: "green" });
  await settle();
  expect(document.querySelectorAll("getsponsoreduk-pill")).toHaveLength(1);
  expect(pillOf(nameEl).textContent).toBe("Not on register");
});
