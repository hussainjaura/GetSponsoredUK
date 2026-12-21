import { SITE_URL } from "../config.js";
import { getSite, readCompanyName } from "./sites.js";
import { createBadge, renderBadge } from "./badge.js";

const site = getSite(location.hostname);
let lastCompany = "";
let badge = null;

// asks the background worker about the company and shows the answer:
async function showStatus(companyName) {
  if (!badge || !badge.isConnected) {
    badge = createBadge();
  }
  renderBadge(badge, { status: "checking", label: "Checking the sponsor register…", reason: "", companyName }, SITE_URL);

  let result;
  try {
    result = await chrome.runtime.sendMessage({ type: "checkCompany", companyName });
  } catch {
    // happens if the extension was updated while the tab stayed open:
    result = { status: "unknown", label: "Reload the page to check again", reason: "", companyName };
  }
  // the user may have opened another job while we waited:
  if (companyName === lastCompany && result) {
    renderBadge(badge, result, SITE_URL);
  }
}

// both sites swap jobs without a page load, so we look again whenever the page changes:
function checkPage() {
  const companyName = readCompanyName(site);
  if (!companyName || companyName === lastCompany) {
    return;
  }
  lastCompany = companyName;
  showStatus(companyName);
}

let timer = null;
function checkSoon() {
  clearTimeout(timer);
  timer = setTimeout(checkPage, 400);
}

if (site) {
  checkPage();
  new MutationObserver(checkSoon).observe(document.body, { childList: true, subtree: true });
}
