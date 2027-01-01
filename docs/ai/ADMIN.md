# Molife — desktop admin

Use the molife-admin skill for this area. The admin is independent of the mobile phone shell. See [UI_GUIDE](UI_GUIDE.md) only for visual tasks.

## Locate the change

| Task | First files |
| --- | --- |
| Route guard and initial loading | `src/app/admin/page.tsx`, `src/server/admin/auth.ts` |
| Sidebar, overview, audit, theme | `src/component/admin/admin-dashboard.tsx` |
| User list, details, activity, password reset | `src/component/admin/admin-users-view.tsx`, `src/server/admin/users.ts`, `src/component/admin/admin-detail-icon.tsx` |
| Catalog table, drag/drop, state actions | `src/component/admin/admin-catalog-view.tsx`, `src/server/admin/catalog.ts` |
| Global expense/income editor | `src/component/admin/admin-category-editor.tsx`, `src/server/global-transaction-categories.ts`, `src/model/transaction-category.ts` |
| Loan category and plan editor | `src/component/admin/admin-loan-editor.tsx`, `src/utils/loan-catalog-edits.ts`, `src/server/loan-catalog.ts` |
| Dialogs and loading | `src/component/admin/admin-ui.tsx`, `src/component/admin/admin-category-editor.module.css`, `src/component/admin/admin-loading.tsx` |
| API, query hooks, contracts | `src/app/api/admin/route.ts`, `src/component/admin/admin-data.ts`, `src/model/admin.ts` |
| Public catalog policy | `src/server/catalog-preferences.ts`, `src/utils/catalog-preferences.ts`, `src/server/market-catalog.ts`, `src/app/api/transaction-categories/route.ts` |

## Access and users

- Every admin page/API uses `requireAdmin` -> `requireUser` -> live DB identity, role, disabled status and sessionVersion. Proxy/cookie alone is not authorization. Same-origin POST, no-store responses, no client-supplied actor ID. Admin sessions last eight hours (normal accounts 30 days).
- User financial information is read-only; admin detail reads and mutations are audited. Detail icons use batched bank/market logo lookups, including inactive entries, with existing bank/asset/provider/category fallbacks.
- Suspend and password reset increment sessionVersion; old JWTs cannot authorize online requests. Restore requires a new login. Delete needs suspension and exact email confirmation; existing cascades remove the user's records. Admin/demo accounts are protected from these operations. Never test deletion on a real user.
- Password reset is a dedicated dialog for non-admin, non-demo users. Require at least 12 characters, at most 72 UTF-8 bytes, matching confirmation in UI; hash server-side with bcrypt. No passwords/hashes in responses, audit, query persistence or logs.
- `User.lastSeenAt` is nullable; login/register and authenticated activity record server time. Activity updates are throttled to five minutes; this is not a live connection indicator. Display Tehran local date/time, or «ثبت نشده» until the first tracked activity. No historical timestamps inferred.
- Admin data uses direct fetch, not the offline client/store. Do not add admin to worker allowlists, local storage or persistent queries. Existing user offline snapshots cannot be remotely revoked while disconnected.

## Catalog behavior

`CatalogPreference` is keyed by (scope, itemId). State (visible/hidden/archived), sortOrder and JSON metadata are independent. The stable seed/DB catalog is the base; changes are applied as overrides. Do not delete or reseed based on visible count. Persist mutations and audit atomically.

| Scope | Editable behavior / public consumer |
| --- | --- |
| `expenseCategory`, `incomeCategory` | State/order + create/edit fa/en, color, icon; `/api/transaction-categories`, transaction picker/history |
| `bank` | State/order; bank account picker and bank loan guide |
| `loanOffer` | State/order + bilingual title/notes, contract kind, rate; public bank loan guide |
| `collateralCategory` | State/order + bilingual label; collateral section navigation |
| `collateralOffer` | State/order + name, collateral membership, amount, rate, term, LTV, fees, collateral, notes, kind, source/evidence; collateral guide |
| `marketCategory`, `marketItem` | State/order; browsing, new choices and watchlist display |

- Hidden parents hide public children. Keep inactive/archived metadata for historical records, held assets and internal reference quotes. Do not confuse admin market ordering with the personal watchlist.
- New global category IDs use `global-`. The public endpoint keeps ordered visible IDs (`builtIn`), personal categories (`categories`), and new/edited global metadata (`global`) separate; retain archived names/icons in history. Automatic loan/installment categories still work. See [TRANSACTIONS](TRANSACTIONS.md).
- Global category icon options use `GLOBAL_TRANSACTION_CATEGORY_ICONS`; personal categories still use `TRANSACTION_CATEGORY_ICONS`. Empty built-in icon override restores fallback. Validate color/icon server-side.
- Loan overrides are validated with `parseLoanEdit` and applied by `getLoanCatalog`; the bank/provider ID and existing user loan plans remain unchanged. The collateral catalog has gold/silver/crypto groups and source/evidence data; do not reintroduce purchase credits or removed groups without a request. Missing terms are unknown. See [ACCOUNTS_LOANS](ACCOUNTS_LOANS.md).
- Public catalog policy is applied separately from raw seed caches. Clients see changes on refetch; offline snapshots may retain older catalog versions.

## Desktop UI

- Maintain compact right sidebar, wide table/content workspace, left-aligned row actions, existing RTL font/theme. Only change admin for admin tasks.
- Catalog order uses drag/drop within each group, persisted with the position action. Show All permits drag/drop across ordinary pagination; Alt+ArrowUp/ArrowDown on the handle supports keyboard reorder.
- Category/loan editors are centered native dialogs with scoped blurred backdrop; reuse their CSS module, existing controls and validation. Admin uses its scoped accessible circular Busy loader; reduced-motion uses a static arc.
- Keep user-detail privacy masking; use shared amount/date formatters and the existing snackbar component.

## Deployment and initial admin

Additive migration sequence (in `prisma/migrations`):
- `20270101120000_admin_dashboard`: User role/status/session fields, CatalogPreference, AdminAuditLog.
- `20270101160000_admin_category_metadata`: nullable CatalogPreference.metadata (also used for loan edits).
- `20270101180000_user_last_seen`: nullable User.lastSeenAt.

Before deployment, back up and verify migration status on the intended database. Preview/staging should have a separate database. Both `npm run dev` and `npm run build` apply migrations; use `npm run build:check` to verify code without applying them. Prisma CLI uses DATABASE_URL; app runtime prefers DATABASE_URL_POOLED with DATABASE_URL fallback. Never reset a production DB to repair a connection error.

After migrations, on a trusted machine set ADMIN_EMAIL (a new non-demo email) and ADMIN_PASSWORD (16+ characters, <=72 UTF-8 bytes), optionally ADMIN_NAME. The script reads shell environment or gitignored .env.local/.env. Run `npm run admin:create`, then remove ADMIN_PASSWORD from the environment. It creates a new hashed-password admin only; it refuses existing addresses. No public registration path grants admin. Login at /login, then /admin (profile also has an admin-only entry). Email/SMS OTP is not implemented. Before public rollout consider admin MFA and login rate limiting; these are not provided by this feature.

## Tests

- Authorization and API: `src/server/admin/auth.test.ts`, `src/server/require-user.test.ts`, `src/app/api/admin/route.test.ts`.
- Users, catalog and overrides: `src/server/admin/users.test.ts`, `src/server/admin/catalog.test.ts`, `src/utils/catalog-preferences.test.ts`, `src/server/global-transaction-categories.test.ts`, `src/utils/loan-catalog-edits.test.ts`.
- UI: `src/component/admin/admin-catalog-view.test.tsx`, `src/component/admin/admin-category-editor.test.tsx`, `src/component/admin/admin-loading.test.tsx`, `src/component/admin/admin-detail-icon.test.tsx`, `src/component/loans/collateral-guide.test.tsx`.
- Focus tests on the relevant change; for shared API/persistence also test affected public consumers. Use `npm run typecheck` and `npm run build:check` as needed. Mock mutations; do not apply real migrations or read real user data for verification.
