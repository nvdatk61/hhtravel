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

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` | ESLint / tsc |
| `npm run db:generate` | Generate a migration from `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |

## Deployment target

Vercel (region `sin1`) + Neon Postgres (Singapore) + Cloudflare R2 for media.
