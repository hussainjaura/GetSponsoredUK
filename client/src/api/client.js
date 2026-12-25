import axios from "axios";

// one shared axios instance, base url comes from env in production:
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  timeout: 10000,
});

export async function getHealth() {
  const res = await api.get("/api/health");
  return res.data;
}

export default api;

// looks up companies on the sponsor register by name:
export async function searchSponsors(query) {
  const res = await api.get("/api/sponsors/search", { params: { q: query } });
  return res.data;
}

// lists skilled worker sponsors in a town, a page at a time:
export async function browseSponsors({ town, word, page }) {
  const res = await api.get("/api/sponsors/browse", { params: { town, word: word || undefined, page } });
  return res.data;
}

// pulls our { error: { message } } shape out of a failed request:
export function getErrorMessage(err) {
  return err.response?.data?.error?.message || "Couldn't reach the server, please try again";
}

// sends a pasted job ad and gets back the company, job title, salary and location we found:
export async function readJobAd(text) {
  const res = await api.post("/api/check/job-ad", { text });
  return res.data;
}

// gets the official job codes that best match a job title:
export async function suggestOccupations(title) {
  const res = await api.get("/api/occupations/suggest", { params: { title } });
  return res.data;
}

// runs the full check on the fields the user confirmed and gets back the verdict and reasons:
export async function checkVerdict(details) {
  const res = await api.post("/api/check/verdict", details);
  return res.data;
}

// gets when the sponsor register and salary rules were last updated:
export async function getMeta() {
  const res = await api.get("/api/meta");
  return res.data;
}
