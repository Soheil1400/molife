# Offline mode (PWA)
 
Read this guide for offline changes, not all project source.

| Area | Files |
| --- | --- |
| Device access, local identity and status | `src/utils/offline/session.ts`, `store.ts`, `src/component/offline-gate.tsx` |
| Read snapshots, saved quotes | `src/utils/client.ts`, `src/utils/offline/cache.ts`, `warm.ts` |
| Persistent status bar | `src/component/app-shell.tsx`, `src/component/offline-status.tsx` |
| Page shell and worker | `public/sw.js`, `src/component/register-sw.tsx`, `src/proxy.ts` |
| Pending creates and retries | `src/utils/offline/queue.ts`, `src/component/add-transaction-drawer.tsx`, `src/component/profile/offline-settings.tsx` |
| Durable server receipts | `src/server/offline-transaction-receipt.ts`, `src/app/api/transactions/route.ts`, `src/server/tx-ledger.ts`, Prisma schema and migration |

## Invariants

- Keep the offline status bar outside `.app-scroll` in the flex shell so it stays visible above scrolling content and sticky page headers. Its existing visibility conditions apply on reconnect.

- Opt in on a personal device while authenticated and online. IndexedDB stores an active owner marker (seven-day local access grant, renewed by online verification), approved query snapshots and pending transaction creates. Storage is not app-encrypted or backed up. Clearing browser/site data can erase an unsynced outbox. No session token/password is stored there.
- The admin route and API are online-only; never add them to worker/page/snapshot allowlists or offline write queues. Catalog preferences can be stale until the next authenticated fetch. Suspension/password reset revokes online sessions but cannot remotely erase existing offline device snapshots; do not label offline activity as online presence.
- APIs remain authoritative. Cache successful allowlisted reads per user, with exact query keys; never serve another user's financial data, cache authentication endpoints, treat network failure as an empty successful result, or show cached prices as live. The signed cookie must match the expected owner header. Only owner-verified pages are warmed; the service worker never serves cached API responses. Cached pages use an app client gate.
- Core routes and current report periods warm on activation, and visited supported pages/queries cache on subsequent online use. Unvisited date ranges/dynamic pages can be unavailable. Reprepare from Profile if necessary. Offline navigation uses cached documents rather than Next RSC requests.
- Only normal income, expense and transfer **creates** enter the durable outbox, including smart-paste batches. Edits/deletes, asset changes, bank-account changes, debt/loan/installment mutations and profile writes require connectivity. Pending records do not change confirmed balances/reports until accepted by the server.
- Enqueue before attempting a network request. Preserve the same UUID and exact serialized payload after uncertain outcomes. Verify server owner and protocol first, then delete an entry only after a successful matching operation acknowledgment. Receipt and transaction/ledger commit atomically; the receipt survives deleting the original transaction. Do not retry a rejected payload under a new ID automatically.
- The active app retries after reconnection and periodically while visible. No closed-app background guarantee. Stop on rejected items for explicit review; logout/disable requires an empty queue. Clear private snapshots when changing user or logging out.

## Validation / deployment

- Run `npx prisma generate`, `npx tsc --noEmit`, `node --check public/sw.js`, and targeted tests for `src/utils/offline`, `src/server/offline-transaction-receipt.test.ts`, `src/proxy.test.ts`, ledger/installment routes. 
- Deploy the matching client/server and new migration `20261228190000_offline_transaction_receipts` together. Existing build runs migration deploy; use a safe database when testing. Never apply to production as part of local verification.
- On a test phone: enable offline mode online and wait for preparation; reload/launch offline; open Home, reports, assets, and accounts; create income, expense and transfer; verify pending entries after reload; reconnect and verify exactly one record and correct ledger effect per create. Check lost-response retry, another account, privacy switch, online logout, and unavailable uncached date ranges.
