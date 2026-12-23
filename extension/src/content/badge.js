export const COLOURS = {
  green: "#1a7f37",
  amber: "#b35900",
  red: "#c62828",
  unknown: "#5f6368",
  checking: "#5f6368",
};

const STYLES = `
  .card {
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 2147483647;
    max-width: 300px;
    padding: 12px 14px;
    border-radius: 10px;
    background: #fff;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
    font: 14px/1.4 system-ui, sans-serif;
    color: #1f1f1f;
    border-left: 6px solid var(--colour);
  }
  .label { font-weight: 600; color: var(--colour); }
  .company { font-size: 12px; color: #5f6368; }
  .reason { margin: 6px 0; }
  .links { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; }
  a { color: #0b57d0; }
  button { border: 0; background: none; color: #5f6368; cursor: pointer; font: inherit; padding: 0; }
`;

// puts the badge in a shadow root so the job site's css can't break it:
export function createBadge(doc = document) {
  const host = doc.createElement("getsponsoreduk-badge");
  const style = doc.createElement("style");
  style.textContent = STYLES;
  const card = doc.createElement("div");
  card.className = "card";
  card.setAttribute("role", "status");
  host.attachShadow({ mode: "open" }).append(style, card);
  doc.body.append(host);
  return host;
}

// points the full check link at the job that is open now:
export function setCheckLink(host, checkLink) {
  host.shadowRoot.querySelector("a").href = checkLink;
}

// fills the badge with the result for one company:
export function renderBadge(host, result, checkLink) {
  const card = host.shadowRoot.querySelector(".card");
  card.style.setProperty("--colour", COLOURS[result.status] || COLOURS.unknown);
  card.dataset.status = result.status;
  card.replaceChildren();

  const label = document.createElement("div");
  label.className = "label";
  label.textContent = result.label;

  const company = document.createElement("div");
  company.className = "company";
  company.textContent = `GetSponsoredUK · ${result.companyName}`;

  card.append(label, company);

  if (result.reason) {
    const reason = document.createElement("p");
    reason.className = "reason";
    reason.textContent = result.reason;
    card.append(reason);
  }

  const links = document.createElement("div");
  links.className = "links";
  const fullCheck = document.createElement("a");
  fullCheck.href = checkLink;
  fullCheck.target = "_blank";
  fullCheck.rel = "noopener";
  fullCheck.textContent = "Check salary and role";
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "Hide";
  close.addEventListener("click", () => host.remove());
  links.append(fullCheck, close);
  card.append(links);
}
