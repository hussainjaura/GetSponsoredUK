import { cleanCompanyName, pickSponsorStatus } from "./sponsorMatch.js";

// asks our api about a company and returns the badge status, never throws:
export async function lookupSponsor(rawName, { apiUrl, fetchFn = fetch }) {
  const companyName = cleanCompanyName(rawName);
  if (companyName.length < 2) {
    return { status: "unknown", label: "No company name found", reason: "", sponsor: null, companyName };
  }

  try {
    const url = `${apiUrl}/api/sponsors/search?q=${encodeURIComponent(companyName)}`;
    const res = await fetchFn(url);
    if (!res.ok) {
      throw new Error(`api answered ${res.status}`);
    }
    const body = await res.json();
    return { ...pickSponsorStatus(body.results || [], companyName), companyName };
  } catch {
    return {
      status: "unknown",
      label: "Couldn't check right now",
      reason: "The GetSponsoredUK api didn't answer. Try again in a minute.",
      sponsor: null,
      companyName,
    };
  }
}

// keeps answers in a small store (chrome.storage.session in the extension) so we don't ask twice:
export async function lookupWithCache(rawName, { store, cacheMs, now = Date.now, ...options }) {
  const key = `sponsor:${cleanCompanyName(rawName).toLowerCase()}`;
  const saved = (await store.get(key))[key];
  if (saved && now() - saved.savedAt < cacheMs) {
    return { ...saved.result, fromCache: true };
  }

  const result = await lookupSponsor(rawName, options);
  // only cache real answers, so a failed call gets retried next time:
  if (result.status !== "unknown") {
    await store.set({ [key]: { savedAt: now(), result } });
  }
  return result;
}
