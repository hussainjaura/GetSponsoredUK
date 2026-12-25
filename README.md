# GetSponsoredUK

A free web app that helps international students and graduates in the UK check, in seconds, whether a job could realistically sponsor them for a Skilled Worker visa.

- Search a company against the Home Office Register of Licensed Sponsors.
- Browse the licensed Skilled Worker sponsors in any UK town or city.
- Paste a job advert and get a plain-English verdict on the sponsor, the role and the salary.

**Try it:** https://main.d38472lvwvu7iu.amplifyapp.com

> This is guidance only, not immigration advice. Always confirm with the employer and the official [gov.uk guidance](https://www.gov.uk/skilled-worker-visa).

<p>
  <img src="docs/screenshots/search.png" alt="company search on a phone showing Barclays Bank UK PLC as a licensed Skilled Worker sponsor" width="260">
  <img src="docs/screenshots/verdict.png" alt="job ad verdict card saying check further because the salary is just under the new entrant rate" width="260">
</p>

## Status

V1 is live on AWS: sponsor search, the job ad checker with the verdict, the about and FAQ page, and a not found page. Every page has been checked at phone width (375px) and on desktop.

- Site: https://main.d38472lvwvu7iu.amplifyapp.com (Amplify, redeploys on every push to `main`)
- Api: https://lz211bgzt4.execute-api.eu-north-1.amazonaws.com/api/health (Lambda + API Gateway in `eu-north-1`)
- The sponsor register refreshes every day and the salary rules every Monday, both on EventBridge.

Next up is V2, starting with a Chrome extension that shows the sponsor badge right on LinkedIn and Indeed job pages.

## How it works

1. **Sponsor check:** the company name is normalised (case, punctuation, "Ltd" vs "Limited", "&" vs "and") and matched against the sponsor register in Postgres with `pg_trgm`, so short names and small typos still find the right company.
2. **Job ad reader:** plain regex and keyword rules pull the company, job title, location and salary out of a pasted ad. No AI calls, so it costs nothing to run. The user can fix anything it gets wrong.
3. **Occupation and salary check:** the job title is matched to official occupation codes, then the salary is compared with the general threshold and the going rate, using the new entrant or immigration salary list rate when they help.
4. **Verdict:** a pure function turns those three checks into likely, check further or unlikely, with a plain reason for each part. If any lookup fails the user still gets an answer with what we know.

## Tech stack

- **Client:** React + Vite, Axios
- **Server:** Node.js + Express (ES modules), Helmet, CORS
- **Database:** PostgreSQL on Neon with Prisma
- **Hosting:** AWS Amplify for the client, AWS Lambda + API Gateway for the API, EventBridge Scheduler for the imports
- **Testing:** Jest + Supertest

## Project structure

```
client/          react + vite frontend
  src/api/       axios instance and api calls
  src/...        components, pages, context, hooks, utils
docs/screenshots readme images
extension/       chrome extension (manifest v3) for linkedin and indeed
  src/content/   reads companies off the job page and list, and draws the badges
  src/shared/    calls the api and picks green, amber or red
  tests/         jest tests
server/          express api
  src/app.js     express app (no listen, reused by tests and lambda)
  src/local.js   starts the server for local dev
  src/lambda.js  wraps the app for aws lambda
  src/jobs/      sponsor and salary rules imports (also lambda handlers)
  scripts/       lambda build script
  src/routes/    route files
  src/services/  the actual logic (search, job ad reader, salary check, verdict)
  src/middleware error handler, 404, validation, rate limits
  src/config/    env loading
  tests/         jest + supertest
```

## Running locally

You need Node.js 22 or newer.

```bash
npm install
cp server/.env.example server/.env
npm run dev
```

This starts the API on http://localhost:5000 and the client on http://localhost:5173. The client proxies `/api` calls to the server, so there is nothing else to configure for local dev.

Other scripts:

| Command | What it does |
|---|---|
| `npm run dev:server` | API only, restarts on file changes |
| `npm run dev:client` | client only |
| `npm test` | runs the client, server and extension tests |
| `npm run import:sponsors -w server` | loads the latest sponsor register into the database |
| `npm run import:salaries -w server` | loads the latest salary thresholds and occupation codes |
| `npm run lint` | runs ESLint on the client, server and extension |
| `npm run build` | builds the client into `client/dist` |
| `npm run build:lambda` | bundles the api and import jobs into `server/dist` for lambda |

## Deploying

Everything runs on the AWS and Neon free tiers.

```
React (Amplify) -> API Gateway HTTP API -> Lambda (Express) -> Neon Postgres
EventBridge Scheduler -> import Lambdas -> Neon Postgres
```

- `template.yaml` is an AWS SAM template with the api lambda, the http api (throttled), the daily sponsor import (05:00 UK time), the weekly salary rules import (Mondays 05:30), log groups that keep 14 days of logs and the cost and error alerts below.
- `amplify.yml` tells Amplify how to build the client from this repo.

### What you need first

1. An AWS account and the AWS CLI + SAM CLI installed and logged in (`aws configure`). If the account was made after 15 July 2025, pick the **Free plan** when signing up: it runs on credits and AWS can't charge the card at all unless you upgrade.
2. The Neon pooled connection string (the same `DATABASE_URL` as `server/.env`).

### Deploy the api and jobs

```bash
npm run build:lambda
sam deploy --guided
```

`--guided` asks for a stack name, a region (we use `eu-north-1`, the region our AWS account is limited to, next to the Amplify app), `DatabaseUrl`, `CorsOrigin` and `AlertEmail`, and lets you keep the defaults for the rest. Use `http://localhost:5173` for `CorsOrigin` the first time, then redeploy with the Amplify domain added once you have it (comma separated). The `ApiUrl` output is the api address. SAM saves your answers to `samconfig.toml`, which is gitignored because it can hold the database url.

Run `npm run db:deploy -w server` before deploying whenever there are new migrations.

### Staying free and getting alerts

The stack sets up its own alerts, all inside the free tier, and they all email `AlertEmail`:

| Alert | Fires when |
| --- | --- |
| Budget, actual spend | anything at all gets charged this month (1% of the $1 budget) |
| Budget, forecast | AWS thinks this month will go past $1 |
| Api errors | the api lambda crashes or times out in a 5 minute window |
| Sponsor import errors | the daily register import fails, so the sponsor data is going stale |
| Salary rules import errors | the weekly salary rules import fails |
| Api traffic spike | the api gets more than 25,000 requests in a day (change with `DailyRequestAlarm`) |

The two budget alerts aren't in `template.yaml` because CloudFormation can't create budgets in every region (including `eu-north-1`). Make the budget once by hand: copy `infra/budget-alerts.json`, swap `ALERT_EMAIL` for your email, then run:

```bash
aws budgets create-budget --account-id <your account id> --budget file://infra/budget.json --notifications-with-subscribers file://path/to/your-budget-alerts.json
```

After the first deploy you get an email from AWS Notifications. **Click the confirm link in it**, or the alarm emails never arrive. Budget emails come from AWS Budgets and need no confirming.

What it all costs on a normal month: nothing. Lambda's 1 million requests a month are free forever, alarms are free up to 10 (we use 4), budgets are free and SNS emails are free up to 1,000 a month. Amplify hosting and the http api are covered by the free tier or Free plan credits. The http api is also throttled to 20 requests a second so nobody can run up a bill. If a budget email ever arrives, check Billing > Bills in the console to see which service it was.

### Deploy the client

1. In the Amplify console, create an app from this GitHub repo on `main`, tick "My app is a monorepo" and set the root to `client`. It picks up `amplify.yml`, and Amplify sets `AMPLIFY_MONOREPO_APP_ROOT=client` for you (add it under environment variables if it's missing, or the build fails).
2. Leave the build instance on the default one, that's the one the free build minutes cover.
3. Add the environment variable `VITE_API_URL` = the `ApiUrl` output from above.
4. Under Rewrites and redirects, replace the default `404-200` rule with one that has source `</^[^.]+$|\.(?!(css|gif|ico|jpg|jpeg|js|json|map|pdf|png|svg|ttf|txt|webmanifest|webp|woff|woff2|xml)$)([^.]+$)/>`, target `/index.html` and type `200 (Rewrite)`. Any path that isn't a real file gets `index.html`, so refreshing or sharing a link like `/check-job-ad` loads the app and React Router shows the right page. The default rule showed the page too, but with a 404 status, which can put off search engines and link previews.
5. Every push to `main` redeploys the client.

## Chrome extension

The extension puts a sponsor badge in the corner of LinkedIn and Indeed job pages. It reads the company name, job title and salary from the job you have open (nothing else, and it never loads other pages from those sites). Only the company name goes to our api for the badge, which shows:

| Badge | Means |
|---|---|
| Green | the company is on the register as an A rated Skilled Worker sponsor |
| Amber | close name match, a B rating, or licensed for other routes only, so check further |
| Red | not on the register |

It only checks the sponsor. "Check salary and role" opens the job ad checker on the website with the company, title and salary already filled in (they are only sent when you click it). If the job doesn't show a salary that box is left empty for you. Answers are cached for 12 hours so flicking between jobs doesn't hit the api.

Jobs in the search results list get a small badge under the company name too: "Sponsor", "Check further" or "Not on register", in the same colours. Hover over it for the reason where the site allows it. A job is only checked once you scroll to it, jobs from the same company share one lookup, and each page sends at most 40 lookups a minute, so on a very long list the last few badges say "Checking…" for a bit.

### Try it locally

1. Open `chrome://extensions` and turn on Developer mode.
2. Click **Load unpacked** and pick the `extension` folder.
3. Open a job on LinkedIn or Indeed and the badge shows up bottom right.

After changing the code, press the reload icon on the extension card and refresh the job page. The extension calls the live api, set in `extension/src/config.js` (keep it in step with `host_permissions` in `manifest.json`). Job sites change their markup often, so if the badges stop showing, the selectors in `extension/src/content/sites.js` are the first thing to check.

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | health check |
| GET | `/api/sponsors/search?q=` | finds licensed sponsors by company name (top 10, best match first) |
| GET | `/api/sponsors/browse?town=&word=&page=` | lists Skilled Worker sponsors in a town or city, 20 a page, `word` is optional and filters by company name |
| GET | `/api/occupations/suggest?title=` | suggests occupation codes for a job title |
| POST | `/api/check/job-ad` | body `{ text }`, returns the company, job title, location and salary found in the ad |
| POST | `/api/check/verdict` | body `{ companyName, jobTitle, salary, socCode?, isNewEntrant }`, returns `{ verdict, reasons, sponsor, occupation, salary, salaryComparison }` |
| GET | `/api/meta` | when the sponsor register was last imported and the current salary thresholds |

Errors always come back as `{ "error": { "message", "code" } }`. The search and check routes are rate limited per IP.

## Data sources

- [Register of licensed sponsors: workers](https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers)
- [Immigration Rules Appendix Skilled Occupations](https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-skilled-occupations)
- [Skilled Worker visa](https://www.gov.uk/skilled-worker-visa)
