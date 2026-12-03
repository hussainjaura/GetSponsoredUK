import prisma from "../config/prisma.js";
import { runImport } from "./importSponsors.js";

// runs the sponsor import from the terminal: npm run import:sponsors
const started = Date.now();

try {
  const result = await runImport();
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`imported ${result.rowsImported} sponsors in ${seconds}s from ${result.source}`);
} catch (err) {
  console.error("sponsor import failed:", err.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
