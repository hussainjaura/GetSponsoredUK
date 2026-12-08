import { build } from "esbuild";
import { rm } from "node:fs/promises";

// one bundle per lambda, so each zip only has the code that function needs:
const entries = {
  api: "src/lambda.js",
  "import-sponsors": "src/jobs/importSponsors.js",
  "import-salary-rules": "src/jobs/importSalaryRules.js",
};

await rm("dist", { recursive: true, force: true });

for (const [name, entry] of Object.entries(entries)) {
  await build({
    entryPoints: [entry],
    outfile: `dist/${name}/index.mjs`,
    bundle: true,
    platform: "node",
    target: "node22",
    format: "esm",
    minify: true,
    sourcemap: true,
    // the aws sdk is already on lambda, so there's no point shipping it:
    external: ["@aws-sdk/*"],
    // some packages still use require, this gives them one inside an es module bundle:
    banner: {
      js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);",
    },
    logLevel: "warning",
  });
  console.log(`built dist/${name}`);
}
