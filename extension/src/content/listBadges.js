import { COLOURS } from "./badge.js";
import { readJobCards } from "./sites.js";

const LABELS = {
  green: "Sponsor",
  amber: "Check further",
  red: "Not on register",
  unknown: "Couldn't check",
  checking: "Checking…",
};

const STYLES = `
  .pill {
    display: inline-block;
    margin: 4px 0;
    padding: 1px 8px;
    border: 1px solid var(--colour);
    border-radius: 999px;
    background: #fff;
    color: var(--colour);
    font: 600 12px/1.5 system-ui, sans-serif;
  }
`;

function createPill(doc) {
  const host = doc.createElement("getsponsoreduk-pill");
  const style = doc.createElement("style");
  style.textContent = STYLES;
  const pill = doc.createElement("span");
  pill.className = "pill";
  host.attachShadow({ mode: "open" }).append(style, pill);
  return host;
}

function renderPill(host, { status, label, reason }) {
  const pill = host.shadowRoot.querySelector(".pill");
  pill.style.setProperty("--colour", COLOURS[status] || COLOURS.unknown);
  pill.dataset.status = status;
  pill.textContent = LABELS[status] || LABELS.unknown;
  // hovering shows the longer reason, there's no room for it in the list:
  pill.title = [label, reason].filter(Boolean).join(". ");
}

// puts a small badge under the company name of each job in the list, but only
// once the job is scrolled into view so we don't look up jobs nobody sees:
export function createListBadges({ site, lookup, doc = document, makeObserver = (cb) => new IntersectionObserver(cb) }) {
  const entries = new WeakMap();

  const observer = makeObserver((changes) => {
    changes
      .filter((change) => change.isIntersecting)
      .forEach(({ target }) => {
        observer.unobserve(target);
        showPill(target);
      });
  });

  async function showPill(nameEl) {
    const entry = entries.get(nameEl);
    entry.pill = createPill(doc);
    renderPill(entry.pill, { status: "checking" });
    nameEl.after(entry.pill);

    const result = await lookup(entry.companyName);
    renderPill(entry.pill, result);
  }

  // safe to call as often as we like, it only touches new or changed jobs:
  return function refresh() {
    readJobCards(site, doc).forEach(({ nameEl, companyName }) => {
      const entry = entries.get(nameEl);
      const isDone = entry?.companyName === companyName && (!entry.pill || entry.pill.isConnected);
      if (isDone) {
        return;
      }
      // the site reused this card for another job, so the old badge is wrong now:
      entry?.pill?.remove();
      entries.set(nameEl, { companyName, pill: null });
      observer.observe(nameEl);
    });
  };
}
