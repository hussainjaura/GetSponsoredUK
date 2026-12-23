import { SITE_URL } from "../config.js";
import { getSite, readCompanyName, readJobTitle, readSalary } from "./sites.js";
import { createBadge, renderBadge, setCheckLink } from "./badge.js";
import { buildCheckLink } from "./checkLink.js";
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

function openJobLink(companyName) {
  return buildCheckLink(SITE_URL, { companyName, jobTitle: readJobTitle(site), salary: readSalary(site) });
}

// shows the big badge for the job that is open:
async function showStatus(companyName) {
  if (!badge || !badge.isConnected) {
    badge = createBadge();
  }
  renderBadge(badge, { status: "checking", label: "Checking the sponsor register…", reason: "", companyName }, openJobLink(companyName));

  const result = await askBackground(companyName);
  // the user may have opened another job while we waited:
  if (companyName === lastCompany) {
    renderBadge(badge, result, openJobLink(companyName));
  }
}

// both sites swap jobs without a page load, so we look again whenever the page changes:
function checkOpenJob() {
  const companyName = readCompanyName(site);
  if (!companyName) {
    return;
  }
  if (companyName === lastCompany) {
    // could be another job at the same company, or the salary loaded late:
    setCheckLink(badge, openJobLink(companyName));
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
