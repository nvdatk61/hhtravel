# HH Travel

HH Travel is a Vietnamese accommodation catalog and management system (TBMS). It gives internal staff one place to maintain accommodation properties, lodging products, pricing, and media, while employees can search the catalog and customers can browse public listings.

## Business overview

### Users and responsibilities

- **Administrator (ADMIN):** manages accommodation properties and lodging products, sets weekday and weekend prices, uploads and organizes product photos/videos, and creates or manages employee accounts.
- **Employee (EMPLOYEE):** searches the internal catalog and uses accommodation/product information for customer support and sales. Internal names and exact property addresses are intended for staff, not public visitors.
- **Customer / public visitor:** browses active public properties and their available products, descriptions, and published media without an account. Customers do not see prices, surcharges, promotions, internal names, or exact addresses.

The system is designed for one administrator account. Employee accounts are created by the administrator. Authentication and role checks are enforced on the server for protected pages and mutations. Employee catalog access is read-only; public queries return only approved public fields.

### Main workflows

1. An administrator creates a property with its accommodation type, internal and public names, province/ward, optional internal address, and customer-facing description.
2. The administrator adds products under a property, including public/internal names, product code, guest capacity, bedrooms, beds, description, and weekday/weekend prices.
3. The administrator uploads images or videos for a product, chooses the cover media, and can edit, hide/reactivate, or archive catalog records.
4. Employees search active accommodation and product listings by name/code, location, and weekday-price range; they can review internal addresses, photos/videos, weekday/weekend/holiday prices, surcharges, and promotions without changing catalog data.
5. Visitors filter the public accommodation catalog by location, view a property, and inspect active product details, descriptions, and media. Public catalog pages do not include prices, surcharges, promotions, internal property names, exact addresses, or original media filenames.

### Application areas

| Route | Audience | Purpose |
|---|---|---|
| `/` | Public | HH Travel brand introduction and entry point to the catalog |
| `/stays` | Public | Browse active accommodation properties |
| `/stays/[publicId]` | Public | Property details and public lodging-product list |
| `/stays/[publicId]/rooms/[productId]` | Public | Public product description, capacity, and media gallery (no pricing) |
| `/api/public/media/[mediaId]` | Public | Streams media only while its property and product remain active; hides original Blob URLs and file names |
| `/login` | Admin and employees | Username/password sign-in |
| `/admin` | Admin | Management overview |
| `/admin/properties` | Admin | Create, list, activate/deactivate, and archive properties |
| `/admin/properties/[id]` | Admin | Manage property details, products, prices, status, and product media |
| `/admin/employees` | Admin | Create and manage employee accounts |
| `/employee` | Employees | Staff landing page |
| `/employee/catalog` | Employees | Read-only search for active properties/products, internal addresses, media, prices, holiday rates, surcharges, and promotions |

## Technology stack

- **Web framework:** Next.js 16 App Router, React 19, and TypeScript 6.
- **Styling:** Tailwind CSS 4 with the project design tokens and responsive UI.
- **Database:** PostgreSQL, provisioned with Neon for production. `pg` provides connections and Drizzle ORM / Drizzle Kit provide typed queries and schema migrations.
- **Authentication:** Better Auth with username/password sign-in, database-backed sessions, and ADMIN/EMPLOYEE roles. Password hashing uses Argon2.
- **Input validation:** Zod schemas validate server action input before database mutations.
- **Media storage:** Vercel Blob stores product images and videos; the database stores media metadata and associations. Public pages stream approved media through `/api/public/media/[mediaId]`, which checks the owning property/product is still active and avoids exposing original Blob paths or filenames.
- **Testing and quality:** Vitest, ESLint, and TypeScript checks.
- **Hosting:** Vercel for the Next.js application.

### Core data concepts

- `user`, `session`, `account`, and `verification` support authentication; users have a role and active status.
- `accommodation_types` classifies properties.
- `properties` contain internal and public names, location, descriptions, and active/archive state.
- `products` belong to properties and contain lodging details such as product code, capacity, bedrooms, and beds.
- `product_prices` stores weekday/weekend VND prices; holiday periods and holiday prices are modeled separately.
- `media` associates an image or video with exactly one property or product, stores file metadata, and identifies cover media.
- `product_surcharges`, `product_promotions`, and `system_settings` support catalog adjustments and system configuration.

## Local development

### Requirements

- Node.js compatible with the project and npm.
- Docker, if using the provided local PostgreSQL container.
- PostgreSQL connection string. The checked-in `docker-compose.yml` is for local development only; production uses managed Neon PostgreSQL.

### Start the application

```bash
npm install
docker compose up -d db
export DATABASE_URL='postgresql://hhtravel:hhtravel@localhost:5432/hhtravel'
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`. If a local environment file is preferred, configure the variables below in `.env.development.local` (do not commit secrets).

### Create the initial administrator

After migrations have run, create the one allowed administrator account:

```bash
ADMIN_USERNAME=admin ADMIN_PASSWORD='<at least 10 characters>' npm run db:seed-admin
```

The seed script does nothing if an administrator already exists. Sign in at `/login`; the administrator can then create employee accounts from `/admin/employees`.

### Environment variables

| Variable | Required for | Purpose |
|---|---|---|
| `DATABASE_URL` | All database-backed routes and migrations | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Authentication, especially production | Secret used to sign/authenticate sessions; keep private |
| `BETTER_AUTH_URL` | Authentication in local or deployed environments | Canonical application URL used by Better Auth; the app derives a local default in development |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Optional auth configuration | Additional trusted origins when explicitly needed |
| `BLOB_READ_WRITE_TOKEN` | Product image/video upload and deletion | Credential supplied by the Vercel Blob integration; never expose to clients |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Initial admin seed command only | Temporary process environment values used to create the initial admin; do not store or commit them |

## Database and migrations

- Drizzle schema: `src/db/schema.ts`.
- Migration files: `drizzle/`.
- Generate a migration after an intentional schema change: `npm run db:generate`.
- Apply committed migrations to the configured `DATABASE_URL`: `npm run db:migrate`.
- Review generated SQL before applying schema changes to a shared or production database.

## Useful commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve a production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm test` | Run the Vitest suite |
| `npm run db:generate` | Generate a Drizzle migration from the schema |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:seed-admin` | Create the initial administrator if none exists |

## Deployment

The web application deploys on Vercel. Production data is stored in Neon PostgreSQL, and product media is stored in Vercel Blob. Configure the production environment variables in the Vercel project, apply pending migrations deliberately before exposing code that depends on them, and verify the production deployment after it becomes Ready. Never include credentials in source, migration files, README examples, or client-side code.

## Project structure

```text
src/
  app/       Next.js routes for public, admin, employee, and login experiences
  db/        Drizzle schema and PostgreSQL connection
  server/    Authentication guards and catalog/employee business logic
  components/ Shared UI components
  lib/       Shared utilities
scripts/     Operational scripts, including initial admin creation
drizzle/     Versioned PostgreSQL migrations
```
