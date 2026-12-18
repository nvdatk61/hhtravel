# Handoff

> Generated: 2026-12-18
> Project: hhtravel (https://github.com/nvdatk61/hhtravel.git)
> Session summary: Admin/Employee rule changes, real contact channels, home page cleanup and a consistent public site; everything is pushed and PR #15 is open and waiting for the user to merge.

## Goal

hhtravel is an accommodation intermediary/catalog (TBMS) with three audiences: Admin, Employee (internal lookup, never sees prices) and public Customer (no login, no booking, no payment). The end state is a production site on Vercel with real properties, real photos and real contact channels, running on Neon Postgres. Stack: Next.js 16 App Router, React 19, TypeScript, Tailwind 4, Drizzle, Better Auth, private Vercel Blob.

## Current State

**Working (all pushed):**
- PR #14 (`feat/admin-ux-and-rules`) is MERGED.
- PR #15 https://github.com/nvdatk61/hhtravel/pull/15 is OPEN (branch `feat/public-site-consistency` into `main`, commit `911dde8`, 21 files). typecheck, lint and tests (30/30) pass on it. The user merges it, never you.
- Contact channels (hotline, zalo, email, facebook_url, address, hours) live in the `system_settings` key/value table (no migration). They are edited at `/admin/settings` and shown as static text in `SiteFooter`.
- The public site shares `SiteHeader`, `SiteFooter` and `ListingCard` across home and `/stays/*`.
- The home page shows real properties with real cover photos; the section is hidden when there are none.
- Employees cannot see or search prices, and the Employee query selects no price columns.

**Not verified / pending:**
- The 4 manual checks in the PR test plan are unticked: home page and footer, /stays style consistency, province filter readability, admin settings validation for email and non-https Facebook links.
- Production has no real contact data yet. After deploy, the user must enter it in `/admin/settings`, because the Neon dev branch data does not carry over to production.
- A dev server (`npm run dev`, background task bvdd402en) may still be running. It was killed once for low memory. Restart it only if asked.

## Files in Play

| File | Why It Matters |
|------|---------------|
| `src/lib/provinces.ts` | `PROVINCES` (34 post-2025 units) and `isProvince` |
| `src/lib/validation.ts` | `moneyField` (digits only, becomes number) and `provinceField` |
| `src/components/form.tsx` | Shared form primitives: `Field`, `MoneyInput`, `ProvinceSelect`, `SaveButton`, `ConfirmButton`, `FormMessage` |
| `src/server/catalog.ts` | `employeeFilterSchema` is `{q, province}` only; `listEmployeeCatalog` selects no prices; `listPublicProperties` filters by exact province |
| `src/server/pricing-admin.ts` | `getPublicContact`, `getAdminSettings`, `updateSettings`, `settingsInputSchema` |
| `src/lib/pricing.ts` | Pricing rule: holiday > weekend (default Fri/Sat) > weekday, per night, no totals |
| `src/lib/contact.ts` | `PublicContact` type and `telHref`, `zaloHref`, `mailHref`, `hasAnyChannel` |
| `src/components/site-header.tsx`, `site-footer.tsx`, `listing-card.tsx` | Shared public chrome. The footer carries `id="contact"` |
| `src/app/page.tsx`, `src/app/home-page.tsx` | Home page. `page.tsx` fetches contact + properties, sorts those with a cover first, takes 6 |
| `src/app/stays/layout.tsx`, `page.tsx`, `[publicId]/page.tsx`, `rooms/[productId]/page.tsx` | Public stay pages in teal editorial style |
| `src/app/globals.css` | Site styles: `page-*` classes, footer grid, `.page-filter select` readable colors |
| `src/app/admin/settings/{actions.ts,settings-form.tsx}` | Contact settings form; the action revalidates `/` |
| `src/app/admin/properties/**` | Admin forms with explicit Save buttons, sectioned product cards, `ConfirmButton` for archive |
| `src/db/index.ts` | pg Pool: connect timeout 25s, idle 30s, keepAlive, max 5, error handler |
| `src/app/admin/employees/actions.ts` | try/catch that returns a friendly error when the DB times out |
| `README.md` | Rewritten for the intermediary positioning, pricing rules, Blob, env var names, Neon dev branch guidance |
| `src/server/catalog.test.ts`, `src/server/pricing-admin.test.ts` | 30 tests in total |

## What Has Been Tried (and Why It Failed)

### Employee creation 500
- **What:** Created an employee on the Neon DB from Vietnam.
- **Why it failed:** `Connection terminated due to connection timeout` at the old 10s limit. The Neon host is in us-east-1 (slow from Vietnam) and has cold starts. Fixed with 25s connect and 30s idle timeouts plus a friendly error. The real fix is a Singapore region, which needs a new Neon project.

### Dev shows stale code after `npm run build`
- **What:** Ran `npm run build` while `npm run dev` was running.
- **Why it failed:** They share `.next`, which gives stale state. Never build while dev is running. The hook blocks `rm -rf .next`, so stop dev and restart it.

### Dev 500 "Element type is invalid … undefined" on Home
- **What:** Hot reload hit this mid-way through a multi-file edit that moved header/footer into `src/components`.
- **Why it failed:** Transient module graph state. Exports were verified correct, and restarting dev cleared it.

### Contact UI attempts
- **What:** Built a card/button contact section, then a contact block.
- **Why it failed:** The user said "UI xấu quá" and then asked for plain static text in the footer. The current footer text is final; do not reintroduce cards.

### Splitting PR #15 off the old branch
- **What:** Applied a plain `git diff` onto a branch from `origin/main`.
- **Why it failed:** Binary PNG deletions. Use `git diff --binary` with `git apply --index`. The old branch was 24 commits ahead because #14 was squash-merged, so it could not be used directly.

### Province filter on /stays
- **What:** Used the default select style on the teal band.
- **Why it failed:** Light text on a light select made it unreadable. Fixed with dark colors on `.page-filter select`.

## Current Best Theory

No open bug. The remaining work is product decisions plus post-merge steps. Do not start any of it without the user's request.

## Next Steps

1. Wait for the user to merge PR #15. Do not merge it. If asked, run `gh pr view 15` to check its state.
2. After deploy, remind the user to fill in the real contact details at `/admin/settings` on production.
3. Ask the user about the open decisions:
   - Should Employees see `exactAddress`? It is currently shown.
   - Move Neon to Singapore (new project, data migration)?
   - Audit log, backups, Neon plan?
4. Offers the user has not answered yet: a script to list or clean orphan Vercel Blob files; a dev seed script; extending the home page body style further.
5. Cleanup: the old branch `feat/admin-ux-and-rules` is stale and was never removed. Ask before deleting it.
6. Check where the git checkout is. `/home/datnv/Work/hhtravel` reported "not a git repo" in the environment, so run `git rev-parse --show-toplevel` and `git branch --show-current` first. The local checkout was last on `feat/public-site-consistency`.

## Key Constraints

- Reply in Vietnamese. Code, identifiers and commit messages stay in English (conventional commits, e.g. `feat: ...`).
- Never read or write `.env` or any secret. The user pasted a Neon connection string once; do not repeat or use it. Refer to env vars by name only.
- The user wants NO `Co-Authored-By` lines in commits. The user's own rule overrides any attribution reminder.
- No commits to `main`; always work on a branch. Ask before adding dependencies, running migrations, or touching CI/CD. No direct production DB connections. Deploys go through CI/CD only.
- Local dev must use the Neon `dev` branch, not `main` (production data). The user declined connecting to `main`.
- The Vercel Blob store is shared between dev and prod. Avoid deleting or uploading real files while testing locally.
- The customer side must never expose price, internal name or exact address. The Employee side must never show or search prices.
- bash-guard blocks: `rm -rf`, commands mentioning `.env` or process env, and command strings resembling a push to main. Split commands and use `gh pr create --body-file`.
- Do not run `npm run build` while `npm run dev` is running. Don't restart dev unprompted (a system message killed it once for low memory).
- Money inputs are digits only. The province list is the fixed 34-unit list.
- `HANDOFF.md` is a scratch file: do not commit it.

## Memory Pointers

- Observations: #2454 (PR #15 opened with deploy notes), #2452 (911dde8 commit contents), #2450/#2451 (binary patch failure and fix), #2426/#2429 (contact info as static footer text), #2442 (dev restart clears "Element type" 500), #2447 (province filter readability).
- Searches worth re-running: `search "hhtravel neon dev branch"`, `search "hhtravel contact settings system_settings"`.
- Full raw transcript: `/home/datnv/.claude/projects/-home-datnv-Work/3f01dbdb-2c2f-4d00-9609-549710c104b3.jsonl`.
