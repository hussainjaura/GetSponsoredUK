import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // sends /api calls to the express server during local dev:
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
