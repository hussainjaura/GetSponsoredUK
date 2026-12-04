# GetSponsoredUK

A free web app that helps international students and graduates in the UK check, in seconds, whether a job could realistically sponsor them for a Skilled Worker visa.

- Search a company against the Home Office Register of Licensed Sponsors.
- Paste a job advert and get a plain-English verdict on the sponsor, the role and the salary.

> This is guidance only, not immigration advice. Always confirm with the employer and the official [gov.uk guidance](https://www.gov.uk/skilled-worker-visa).

## Status

Early development. The client and server scaffold is in place, the sponsor search and job ad checker are coming next.

## Tech stack

- **Client:** React + Vite, Axios
- **Server:** Node.js + Express (ES modules), Helmet, CORS
- **Database (planned):** PostgreSQL on Neon with Prisma
- **Hosting (planned):** AWS Amplify for the client, AWS Lambda + API Gateway for the API
- **Testing:** Jest + Supertest

## Project structure

```
client/          react + vite frontend
  src/api/       axios instance and api calls
  src/...        components, pages, context, hooks, utils
server/          express api
  src/app.js     express app (no listen, reused by tests and lambda)
  src/local.js   starts the server for local dev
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
