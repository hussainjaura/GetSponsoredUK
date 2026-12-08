# GetSponsoredUK

A free web app that helps international students and graduates in the UK check, in seconds, whether a job could realistically sponsor them for a Skilled Worker visa.

- Search a company against the Home Office Register of Licensed Sponsors.
- Paste a job advert and get a plain-English verdict on the sponsor, the role and the salary.

> This is guidance only, not immigration advice. Always confirm with the employer and the official [gov.uk guidance](https://www.gov.uk/skilled-worker-visa).

## Status

The V1 features (sponsor search, job ad checker, verdict, about page) work locally. AWS deploy config is in place and the first deploy is next.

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
server/          express api
  src/app.js     express app (no listen, reused by tests and lambda)
  src/local.js   starts the server for local dev
  src/lambda.js  wraps the app for aws lambda
  src/jobs/      sponsor and salary rules imports (also lambda handlers)
  scripts/       lambda build script
  src/routes/    route files
  src/middleware error handler, 404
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
| `npm test` | runs the server tests |
| `npm run import:sponsors -w server` | loads the latest sponsor register into the database |
| `npm run import:salaries -w server` | loads the latest salary thresholds and occupation codes |
| `npm run lint` | runs ESLint on client and server |
| `npm run build` | builds the client into `client/dist` |
| `npm run build:lambda` | bundles the api and import jobs into `server/dist` for lambda |

## Deploying

Everything runs on the AWS and Neon free tiers.

```
React (Amplify) -> API Gateway HTTP API -> Lambda (Express) -> Neon Postgres
EventBridge Scheduler -> import Lambdas -> Neon Postgres
```

- `template.yaml` is an AWS SAM template with the api lambda, the http api (throttled), the daily sponsor import (05:00 UK time), the weekly salary rules import (Mondays 05:30) and log groups that keep 14 days of logs.
- `amplify.yml` tells Amplify how to build the client from this repo.

### What you need first

1. An AWS account with billing alerts on, and the AWS CLI + SAM CLI installed and logged in (`aws configure`).
2. The Neon pooled connection string (the same `DATABASE_URL` as `server/.env`).

### Deploy the api and jobs

```bash
npm run build:lambda
sam deploy --guided
```

`--guided` asks for a stack name, a region (e.g. `eu-west-2`), `DatabaseUrl` and `CorsOrigin`. Use `http://localhost:5173` for `CorsOrigin` the first time, then redeploy with the Amplify domain added once you have it (comma separated). The `ApiUrl` output is the api address. SAM saves your answers to `samconfig.toml`, which is gitignored because it can hold the database url.

Run `npm run db:deploy -w server` before deploying whenever there are new migrations.

### Deploy the client

1. In the Amplify console, create an app from this GitHub repo on `main`. It picks up `amplify.yml`.
2. Add the environment variable `VITE_API_URL` = the `ApiUrl` output from above.
3. Under Rewrites and redirects, add `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>` -> `/index.html` (200) so page refreshes on routes like `/check-job-ad` work.
4. Every push to `main` redeploys the client.

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | health check |
| GET | `/api/sponsors/search?q=` | finds licensed sponsors by company name |
| GET | `/api/occupations/suggest?title=` | suggests occupation codes for a job title |

Errors always come back as `{ "error": { "message", "code" } }`.

## Data sources

- [Register of licensed sponsors: workers](https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers)
- [Immigration Rules Appendix Skilled Occupations](https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-skilled-occupations)
- [Skilled Worker visa](https://www.gov.uk/skilled-worker-visa)
