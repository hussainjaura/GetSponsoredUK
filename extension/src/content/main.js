import { SITE_URL } from "../config.js";
import { getSite, readCompanyName } from "./sites.js";
import { createBadge, renderBadge } from "./badge.js";
import { createListBadges } from "./listBadges.js";
import { createLookupQueue } from "./lookupQueue.js";

const site = getSite(location.hostname);
let lastCompany = "";
let badge = null;

async function askBackground(companyName) {
  try {
    const result = await chrome.runtime.sendMessage({ type: "checkCompany", companyName });
    if (result) {
      return result;
    }
  } catch {
    // happens if the extension was updated while the tab stayed open:
  }
  return { status: "unknown", label: "Reload the page to check again", reason: "", companyName };
}

// shows the big badge for the job that is open:
async function showStatus(companyName) {
  if (!badge || !badge.isConnected) {
    badge = createBadge();
  }
  renderBadge(badge, { status: "checking", label: "Checking the sponsor register…", reason: "", companyName }, SITE_URL);

  const result = await askBackground(companyName);
  // the user may have opened another job while we waited:
  if (companyName === lastCompany) {
    renderBadge(badge, result, SITE_URL);
  }
}

// both sites swap jobs without a page load, so we look again whenever the page changes:
function checkOpenJob() {
  const companyName = readCompanyName(site);
  if (!companyName || companyName === lastCompany) {
    return;
  }
  lastCompany = companyName;
  showStatus(companyName);
}

if (site) {
  const refreshList = createListBadges({ site, lookup: createLookupQueue({ ask: askBackground }) });
  let timer = null;

  const checkPage = () => {
    checkOpenJob();
    refreshList();
  };
  const checkSoon = () => {
    clearTimeout(timer);
    timer = setTimeout(checkPage, 400);
  };

  checkPage();
  new MutationObserver(checkSoon).observe(document.body, { childList: true, characterData: true, subtree: true });
}
