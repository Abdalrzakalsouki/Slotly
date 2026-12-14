# Slotly API

NestJS and TypeScript API for [Slotly](../README.md).

## In place so far

- Health (`GET /health`) and database readiness (`GET /ready`) endpoints
- OpenAPI docs at `/docs`
- Zod validation for requests and environment variables
- Structured logging with Pino
- PostgreSQL access through Drizzle
- Docker Compose for PostgreSQL, Redis and Mailpit
- CI: format, lint, typecheck, unit and integration tests

## Run it locally

Needs Node.js 24, pnpm and Docker.

```bash
pnpm install
cp .env.example .env      # fill in the values and add DATABASE_URL
docker compose up -d database redis mailpit
pnpm run start:dev        # http://localhost:3000/docs
```

## Tests

```bash
pnpm run test             # unit
pnpm run test:int         # integration, against a real PostgreSQL (needs Docker)
```
