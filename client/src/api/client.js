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
