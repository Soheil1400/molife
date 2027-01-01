---
name: molife-admin
description: Develop Molife desktop admin dashboard, role/session checks, user details and password resets, last online activity, audit, global categories, banks, loan guides and market catalog visibility/order.
---

# Admin dashboard

Read `docs/ai/ADMIN.md` first; for visual changes also read the applicable part of `docs/ai/UI_GUIDE.md`.

1. Locate the view or action in the admin map. Keep the desktop RTL sidebar, compact left-aligned actions, native modal editors and scoped Busy loader; do not modify the mobile app layout or watchlist reorder for admin-only requests.
2. For user changes, verify `requireAdmin`, same-origin POST, server validation and audit. Read identity/role/sessionVersion from the DB; protect admin/demo accounts. Never return or log passwords/hashes, persist admin responses offline, or change user financial records directly. Last activity is approximate; never fabricate history or treat it as a live connection.
3. For catalog changes, preserve IDs, seed/base entries and historic metadata. Use scoped CatalogPreference state/order/metadata, not physical deletion; validate edits, keep order within group and keep public choices distinct from historical/reference lookups. Check the affected public consumer, not just the admin table.
4. Use existing admin/data components and focused tests from ADMIN.md, including unauthorized/cross-origin requests and persistence/visibility where applicable. Run TypeScript for code changes and `npm run build:check` for route/prerender changes; use mock/test data, never a live DB for verification.
5. Update only the corresponding guide if paths or contracts change. Return the changed files and exact verification/limits. No credential or destructive database commands in automated verification.
