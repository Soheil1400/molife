# Molife admin

## Deployment / initial admin

1. Merge the changed files into the current project. Deploy normally; the existing Vercel build runs Prisma migrations. The migration adds three User fields and two tables without removing any prior fields or data. Back up the DB before applying migrations.
2. On a trusted local machine with the migrated DB connection available, install the project's dependencies. Set ADMIN_EMAIL (a **new** non-demo email address) and ADMIN_PASSWORD (a unique strong password, at least 16 characters, not over 72 UTF-8 bytes). The script reads .env.local / .env or shell environment and DATABASE_URL_POOLED / DATABASE_URL. These files are gitignored. Do not put credentials in the repository or pass a password through command arguments. No email delivery configuration is currently needed.
3. Run `npm run admin:create`. The script inserts only a new admin, hashes the password server-side, and refuses an address already used by any account. It does not promote existing or demo accounts. Remove ADMIN_PASSWORD from the local environment/file when done.
4. Sign in through the existing /login page with the new admin account. It goes to /admin. The profile page also includes an admin-only entry. Normal users cannot load the admin page or API. For production enable login rate limiting and consider MFA; the existing password login is otherwise unchanged. No admin account is created through public registration.

## Boundaries

| Area | Source |
| --- | --- |
| Desktop admin page and guard | `src/app/admin/page.tsx` |
| Admin components | `src/component/admin` |
| Admin API, authorization, read-only detail, change actions | `src/app/api/admin/route.ts`, `src/server/admin/*` |
| Role / online account session revocation | `src/server/require-user.ts`, `src/server/session.ts` |
| Catalog policy | `src/model/admin.ts`, `src/server/catalog-preferences.ts`, `src/utils/catalog-preferences.ts` |
| Public DB catalogs | `src/server/market-catalog.ts`, `src/server/loan-catalog.ts`, `src/app/api/transaction-categories/route.ts` |

- Admin login uses an eight-hour session (normal accounts keep their existing 30-day policy). Admin role comes only from the DB, never from a client field or the JWT. Every admin API checks authorization and returns no-store responses; mutations validate same origin. Don't include password hashes, session secrets, push keys or DB URLs in the admin API. User detail views and mutations are recorded in AdminAuditLog.
- Suspend increments sessionVersion. Old JWTs no longer authorize online reads/writes. Restoring requires a fresh login. Delete is available only after suspension and exact email confirmation. Demo and admin accounts cannot be suspended or deleted through the panel. Existing device-only offline snapshots cannot be remotely revoked until a device reconnects.
- User financial records are read-only (avoid bypassing ledger rules). Deleting an entire confirmed account uses existing DB cascades. Do not perform that operation in automated tests or against a production DB for verification.
- CatalogPreference is authoritative for display and order; IDs and provider mappings stay intact. Archived or hidden rows remain in the seed source for recovery and continued existing-asset/transaction/loan metadata. Never physically remove catalog rows or reseed based on the visible count. Category and bank policy also hides their public children. Transaction categories control manual choices, not historical/automatic loan and installment categories. Catalog changes are visible when the client re-fetches, not immediately on disconnected devices. Market watchlist preferences stay device-local, and archived symbols remain available internally for portfolio valuation and reference quotes.
- Admin API uses direct fetch, not the offline API/store. Keep admin data out of local storage and Service Worker caches. The admin interface uses existing Molife CSS variables/font with a desktop layout, in Persian.

Tests: `src/server/admin/auth.test.ts`, `src/server/admin/catalog.test.ts`, `src/server/require-user.test.ts`, `src/app/api/admin/route.test.ts`, `src/utils/catalog-preferences.test.ts`. Use `npm run build:check` (not the migration-deploy build) for local verification.

- Expense/income categories support admin-managed names (fa/en), icon and color through nullable CatalogPreference.metadata. New global IDs use the global- prefix; existing IDs and financial history remain unchanged. The category endpoint exposes visible ordered choices and historical metadata separately; personal category selection must exclude global records from the personal list. Archived categories retain metadata for existing and offline transactions. Apply the additive admin_category_metadata migration before deploying this change. All admin catalog rows use drag/drop within their own group, persisting via the existing position action. For long lists, the Show All button makes rows on different pages available for drag/drop; Alt+ArrowUp/ArrowDown on the handle also supports keyboard reorder.
- The category editor uses a scoped native modal with its own CSS module. Its larger icon list is GLOBAL_TRANSACTION_CATEGORY_ICONS, validated server-side and resolved in TxIcon; the personal category picker continues using TRANSACTION_CATEGORY_ICONS. Resetting a built-in category's color/icon restores its original tokens (empty icon override), not a new identity.
- Admin loading uses the same accessible indeterminate circular Busy indicator in all sections and on the route's access-check fallback. Keep its styles scoped to admin; reduced-motion users see a static arc. The actions column is aligned to the left edge of RTL admin tables.
