import { defineConfig } from "prisma/config";

// loads server/.env for prisma cli commands when it exists:
try {
  process.loadEnvFile();
} catch {
  // no .env file, fall back to real env vars:
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  // migrations need the direct connection, the pooled one is for the app:
  datasource: {
    url: process.env.DIRECT_URL || process.env.DATABASE_URL,
  },
});
