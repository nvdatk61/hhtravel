# HH Travel

HH Travel is an accommodation **intermediary**: it connects customers with villas, homestays, hotels and resorts. This repository is its catalog and management system (TBMS). Staff maintain properties, lodging products, pricing and media in one place; employees look up listings to advise customers; customers browse a public catalog and contact HH Travel for advice and a nightly quote. There is no online booking, payment or inventory.

## Business overview

### Users and responsibilities

- **Administrator (ADMIN):** manages properties and lodging products, weekday/weekend/holiday prices, surcharges, holiday periods, system settings (weekend days, hotline, Facebook), media, and employee accounts. There is exactly one administrator account.
- **Employee (EMPLOYEE):** read-only lookup of active properties and products (room numbers, exact address, photos/videos, capacity, view, "other" notes) **with prices** to advise and quote customers: weekday and weekend prices, holiday prices of active holidays that have not ended, and surcharge amounts. Employees cannot change anything. Employees and admins can filter the lookup by keyword and by a nightly price range (weekday or weekend price inside the range). Search keywords are used for matching but not shown.
- **Customer / public visitor:** browses active properties and products with photos and videos, without an account. Customers do not see prices, surcharges, promotions, search keywords, room numbers, "other" notes or exact addresses, and contact HH Travel (hotline / Facebook) for a quote.

Authentication and role checks are enforced on the server for every protected page, server action and route handler. Public queries return only approved public fields.

### Pricing rules

Prices are whole VND **per night**; the system never computes totals. For a given night (identified by its check-in date, Vietnam calendar date):

1. the product's holiday price, if the night falls in an active holiday period and the product has a price for it;
2. otherwise the weekend price, if the weekday is one of the configured weekend days (default Friday and Saturday);
3. otherwise the weekday price.

Active holiday periods may not overlap. The rule lives in `src/lib/pricing.ts` (`nightlyPrices`) with unit tests; the Admin settings page controls the weekend days.

### Main workflows

1. The administrator sets weekend days and the public contact channels (hotline, Zalo, email, Facebook, office address, working hours) in `/admin/settings` and defines holiday periods in `/admin/holidays`.
2. The administrator creates a property (name, type, optional search keywords, province from the official list, optional area from that province's post-2025 commune list, exact address, description) and adds products (room class such as Deluxe, internal room number, capacity, beds, view, weekday/weekend prices).
3. Per product the administrator enters holiday prices, surcharges and free-form "other" notes (for example extra-guest rules), and uploads images or videos (MP4/MOV) and chooses the cover.
4. Employees search by keyword and review the internal details and prices.
5. Visitors search by keyword (a place such as Sapa, Tam Đảo or Sài Gòn), open a property and a room, and use the contact channels to reach HH Travel.

### Application areas

| Route | Audience | Purpose |
|---|---|---|
| `/` | Public | Landing page (HH Travel as intermediary, how it works, contact) |
| `/stays` | Public | Browse active properties, search by keyword |
| `/stays/[publicId]` | Public | Property details and public product list |
| `/stays/[publicId]/rooms/[productId]` | Public | Product description, capacity and media gallery (no pricing) |
| `/api/public/media/[mediaId]` | Public | Streams media only while its property and product are active |
| `/login` | Admin, employees | Username/password sign-in; `/post-login` routes by role |
| `/admin` | Admin | Overview |
| `/admin/properties`, `/admin/properties/[id]` | Admin | Properties, products, prices, holiday prices, surcharges, media |
| `/admin/holidays` | Admin | Holiday periods |
| `/admin/employees` | Admin | Employee accounts |
| `/admin/settings` | Admin | Weekend days and public contact channels |
| `/api/admin/media/[mediaId]` | Admin | Preview of any uploaded file |
| `/employee/catalog` | Employees, Admin | Read-only lookup with prices and price-range search |

## Technology stack

- **Web:** Next.js 16 App Router, React 19, TypeScript 6, Tailwind CSS 4.
- **Database:** PostgreSQL (Neon in production) with `pg` and Drizzle ORM / Drizzle Kit. The pool uses short idle and bounded connect timeouts for serverless Postgres.
- **Authentication:** Better Auth (username plugin), Argon2 password hashing, database-backed sessions plus a 60 s cookie cache, rate limits stored in the database, and a 15-minute lockout after 5 failed sign-ins. `src/proxy.ts` (Next.js 16's replacement for `middleware.ts`, always on the Node.js runtime) re-checks the session on every `/admin` and `/employee` request and forwards Better Auth's refreshed cookies — a React Server Component cannot write cookies itself, so without this a signed-in session would never slide its expiry forward.
- **Validation:** Zod on every server action; money fields accept digits only; provinces must be one of the 34 current provincial-level units (`src/lib/provinces.ts`) and an area must belong to its province (`src/lib/wards.ts`, 3,321 communes from provinces.open-api.vn v2, served to the admin form by `/api/admin/wards`).
- **Search:** public and employee search match the keyword against the property name, the hidden search keywords, the province and area (and, for employees, room class, room number and view), ignoring Vietnamese accents and case (`src/lib/search.ts`; the SQL side uses `translate()`, no database extension). "Sài Gòn", "sai gon" and "SÀI GÒN" all match.
- **Media:** a **private** Vercel Blob store. Browsers upload directly with a short-lived client token; files are only readable through authorized routes (`/api/public/media`, `/api/admin/media`) that stream them with the server-side token and support byte ranges for video.
- **Quality:** Vitest, ESLint, `tsc --noEmit`.
- **Hosting:** Vercel. Keep the Vercel function region and the Neon region the same (ideally Singapore) to avoid slow database round trips.

### Core data concepts

- `user`, `session`, `account`, `verification`, `rate_limit`: authentication; users have a role and active flag.
- `accommodation_types` (seeded by migration), `properties` (soft delete via `deleted_at`; `public_name` is the name everyone sees, `search_keywords` holds hidden search aliases), `products` (`public_name` is the room class, `product_name` the internal room number, plus `view`).
- Deprecated columns kept so no data is lost (no longer written or shown): `properties.internal_name` (copied into `search_keywords` by migration 0003), `products.product_code`, `products.bedrooms`.
- `product_prices` (weekday/weekend), `holiday_periods`, `product_holiday_prices`, `product_surcharges`, `product_promotions` (no longer shown in the UI; data kept), `product_extras` (label + text, no amount).
- `media`: one image or video owned by exactly one property or product; at most one cover per owner.
- `system_settings`: key/value JSON (`weekend_days`, `hotline`, `zalo`, `email`, `facebook_url`, `address`, `hours`).

## Local development

### Requirements

- Node.js and npm.
- A PostgreSQL database. Either Docker (`docker compose up -d db`, development only) or a **separate Neon branch** for development. Do not point a development machine at the production database.
- A Vercel Blob store created with **Private** access (the access mode cannot be changed later) and its read-write token, if you want to test uploads.

### Start the application

```bash
npm install
# create a local environment file with the variables below, then:
DATABASE_URL='<connection string>' npx drizzle-kit migrate
npm run dev
```

Open `http://localhost:3000`. Never commit secrets.

### Environment variables

| Variable | Required for | Purpose |
|---|---|---|
| `DATABASE_URL` | Everything database-backed, migrations | PostgreSQL connection string (use the pooled host on Vercel) |
| `BETTER_AUTH_SECRET` | Authentication | Long random secret; generate one per environment, e.g. `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Authentication | Public base URL, e.g. `http://localhost:3000` |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Optional | Extra trusted origins (comma separated) |
| `BLOB_READ_WRITE_TOKEN` | Media upload, preview, delete | Token of the **private** Blob store; server-side only |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Admin seed command only | Passed on the command line, not stored |

### Create the initial administrator

```bash
ADMIN_USERNAME=admin ADMIN_PASSWORD='<at least 8 characters>' DATABASE_URL='<connection string>' npm run db:seed-admin
```

The script does nothing if an administrator already exists. The administrator then creates employees at `/admin/employees`.

### Try the full flow with data

Settings (hotline, Facebook) → holiday period → property → product with prices → holiday price, surcharge → upload media → create an employee. Then check `/stays` in a private window (no prices) and `/employee/catalog` as the employee (prices shown, nothing editable).

## Database and migrations

- Schema: `src/db/schema.ts`; migrations: `drizzle/`.
- After a schema change: `npm run db:generate`, review the SQL, then `npm run db:migrate`.
- **Apply migrations to the target database before deploying code that depends on them.** A missing table (for example `rate_limit`) makes every sign-in fail with HTTP 500.

## Useful commands

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` / `npm test` | ESLint / TypeScript / Vitest |
| `npm run db:generate` / `db:migrate` / `db:studio` | Drizzle |
| `npm run db:seed-admin` | Create the initial administrator |

## Deployment

Vercel hosts the app, Neon the database, Vercel Blob (private store) the media. Set the environment variables on the Vercel project for Production, run pending migrations against the production database yourself (not from an assistant session), then redeploy. After setting or changing a variable, redeploy so it takes effect. Verify sign-in, an upload and a public page after the deployment is Ready.

Notes:

- Vercel's free Hobby plan is for non-commercial use; a business site needs a paid plan.
- Soft-deleted ("archived") products and properties keep their rows and their Blob files; deleting a single media item removes its Blob file. Failed uploads can leave orphaned Blob files.
- Cached public media can take up to five minutes to disappear after a property is hidden.

## Project structure

```text
src/
  app/        Routes: public, admin, employee, login, API
  components/ Shared form components
  db/         Drizzle schema and PostgreSQL connection
  lib/        Pricing rules, provinces, media rules, validation
  server/     Auth guards, catalog, pricing admin, employees, media streaming
  proxy.ts    Refreshes session cookies for /admin and /employee (Next.js 16 middleware)
scripts/      Operational scripts (initial admin)
drizzle/      Versioned migrations
```
