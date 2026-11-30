# student-education-api

[![ci](https://github.com/sreecharan-desu/student-education-api/actions/workflows/ci.yml/badge.svg)](https://github.com/sreecharan-desu/student-education-api/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Backend for an AP SCERT class 6–10 learning app: JWT auth, a single aggregated dashboard call, plus tasks, subjects, progress, announcements, and bookmarks.

**Live:** https://student-education-api-sreecharan-desus-projects.vercel.app · Swagger: [/api/docs](https://student-education-api-sreecharan-desus-projects.vercel.app/api/docs) · Health: [/api/v1/health](https://student-education-api-sreecharan-desus-projects.vercel.app/api/v1/health)

Swagger: `/api/docs` · Routes: `/api/v1/*`

## Endpoints overview

| Area | Paths |
|---|---|
| Health | `GET /api/v1/health` |
| Auth | `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout` |
| Dashboard | `GET /api/v1/dashboard` (+ `/tasks`, `/subjects`, `/continue-learning`, `/progress`, `/announcements`, `/bookmarks`) |
| Announcements | `PATCH /api/v1/announcements/:id/read` |

Student identity comes from the JWT only, so one student cannot read another’s data.

## Run locally

Needs Node 24+, and Postgres (Docker container `vidya-postgres` or any local instance on 5432).

```bash
npm ci
cp .env.example .env
npx prisma migrate dev
npm run seed
npm run start:dev          # http://localhost:3000/api/docs
```

Or `./start.sh` once Postgres is available.

## Stack

NestJS on Fastify · TypeScript · Prisma 6 · Postgres · Helmet · Throttler · class-validator · Jest · Vercel Function (`api/index.mjs`)

## Tests

```bash
npm run lint
npm run build
npm test                   # 16 unit tests; needs Node 24+
```

## Deploy (Vercel)

`api/index.mjs` is the serverless entry; `vercel.json` rewrites all paths to it (including Swagger at `/api/docs`).

1. Create a Neon Postgres database and copy the connection string.
2. Run migrations once against that database: `DATABASE_URL=... npx prisma migrate deploy`
3. In Vercel: Add New → Project → import this GitHub repo.
4. Set environment variables: `DATABASE_URL` (Neon), `JWT_SECRET` (long random string), optionally `JWT_EXPIRES_IN=15m`.
5. Deploy. Open `https://student-education-api-sreecharan-desus-projects.vercel.app/api/docs`.

`postinstall` runs `prisma generate`. Prisma is built with the `rhel-openssl-3.0.x` binary for Vercel’s Node runtime.

## License

MIT — see [LICENSE](LICENSE).

Built by [SreeCharan Desu](https://www.sreecharandesu.in) · [more projects](https://www.sreecharandesu.in/work)
