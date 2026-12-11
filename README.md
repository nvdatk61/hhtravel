# hhtravel

Accommodation catalog (TBMS): Admin CMS, Employee lookup, public Customer site.
Stack: Next.js (App Router) + TypeScript, Tailwind CSS, PostgreSQL + Drizzle ORM.

## Development

```bash
npm install
cp .env.example .env        # then adjust if needed
docker compose up -d db     # local Postgres (dev only)
npm run db:migrate          # apply migrations in ./drizzle
npm run dev
```

## Environment variables

| Name | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string |
| `BETTER_AUTH_SECRET` | Long random secret for sessions (required in production) |
| `BETTER_AUTH_URL` | Public base URL, e.g. `http://localhost:3000` |

## First Admin account

Exactly one ADMIN is allowed. Create it once after migrating:

```bash
ADMIN_USERNAME=admin ADMIN_PASSWORD='<min 10 chars>' npm run db:seed-admin
```

The Admin then creates Employee accounts at `/admin/employees`.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` | ESLint / tsc |
| `npm run db:generate` | Generate a migration from `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |

## Deployment target

Vercel (region `sin1`) + Neon Postgres (Singapore) + Cloudflare R2 for media.
