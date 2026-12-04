import prisma from "../config/prisma.js";
import { runSalaryImport } from "./importSalaryRules.js";

// updates the salary rules from the terminal: npm run import:salaries
try {
  const result = await runSalaryImport();
  console.log(`imported ${result.occupations} occupations and ${result.thresholds} salary thresholds`);
} catch (err) {
  console.error("salary rules import failed:", err.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
