import { API_URL, CACHE_MS } from "./config.js";
import { lookupWithCache } from "./shared/sponsorApi.js";

// content scripts send us the company name, we call the api here so the job sites never see it:
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "checkCompany") {
    return false;
  }

  lookupWithCache(message.companyName, {
    apiUrl: API_URL,
    cacheMs: CACHE_MS,
    store: chrome.storage.session,
  }).then(sendResponse);

  // keeps the message channel open until the async answer is sent:
  return true;
});
