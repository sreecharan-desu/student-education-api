# student-education-api

[![ci](https://github.com/sreecharan-desu/student-education-api/actions/workflows/ci.yml/badge.svg)](https://github.com/sreecharan-desu/student-education-api/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Backend for an AP SCERT class 6–10 learning app: JWT auth, a single aggregated dashboard call, plus tasks, subjects, progress, announcements, and bookmarks.

Swagger (after deploy): `/api/docs` · Routes: `/api/v1/*`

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

NestJS on Fastify · TypeScript · Prisma 6 · Postgres · Helmet · Throttler · class-validator · Jest

## Tests

```bash
npm run lint
npm run build
npm test                   # 16 unit tests; needs Node 24+
```

## Deploy (Render)

`render.yaml` + `Dockerfile` define a free Web Service.

1. Create a free Postgres (Neon is fine) and copy its connection string.
2. In Render: New → Blueprint → this repo → apply.
3. Set `DATABASE_URL` on the service to that connection string (JWT secret is generated for you).
4. After the first deploy, open `https://<your-service>.onrender.com/api/docs`.

The container runs `prisma migrate deploy` on boot. Free web services sleep when idle; the first request after sleep can take a minute.

## License

MIT — see [LICENSE](LICENSE).

Built by [SreeCharan Desu](https://www.sreecharandesu.in) · [more projects](https://www.sreecharandesu.in/work)
