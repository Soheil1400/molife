# Molife — task router

Read this index first, then only the guide for the task. Paths below refer to the current source, not a proposed architecture. Code and tests override stale documentation.

## Start here

| Task | Guide | First files |
| --- | --- | --- |
| Market quotes, cards, watchlist, bubble, funds, market sessions | [MARKETS](MARKETS.md) | `src/component/markets/market-category-view.tsx`, `src/component/markets/use-market-category-quotes.ts`, `src/utils/market-pages.ts` |
| Assets, allocation, quantity, buy cost, cash | [ASSETS](ASSETS.md) | `src/component/assets/assets-view.tsx`, `src/component/assets/use-asset-portfolio.ts`, `src/utils/assets.ts` |
| Report (گزارش), chart, dates, filters, account transactions | [REPORTS](REPORTS.md) | `src/component/stats/stats-view.tsx`, `src/utils/report-range.ts` |
| Home, create/edit/delete transactions, categories | [TRANSACTIONS](TRANSACTIONS.md) | `src/component/home/home-view.tsx`, `src/component/add-transaction-drawer.tsx` |
| Smart Paste draft/confirmation | [TRANSACTIONS](TRANSACTIONS.md) | `src/component/transaction/use-smart-paste-flow.ts`, `src/component/transaction/smart-paste-view.tsx` |
| Bank accounts, loans, installments, debts, payment logic | [ACCOUNTS_LOANS](ACCOUNTS_LOANS.md) | `src/component/bank-accounts`, `src/component/loans`, `src/component/installments`, `src/component/debts` |
| Daily yield (سود روزشمار), plan comparison, simulator | [PROJECT_MAP](PROJECT_MAP.md) | `src/component/daily-yield/daily-yield-view.tsx`, `src/utils/daily-yield.ts` |
| Offline PWA, snapshots, transaction outbox, retries | [OFFLINE](OFFLINE.md) | `src/utils/offline`, `public/sw.js` |
| Admin dashboard, user activity/password, catalog visibility/order/editing | [ADMIN](ADMIN.md) | `src/component/admin/admin-dashboard.tsx`, `src/app/api/admin/route.ts`, `src/server/admin` |
| Profile, auth, update, alerts and notifications | [PROFILE](PROFILE.md) | `src/component/profile/profile-view.tsx` |
| Styling, drawers, buttons, loading, RTL, privacy | [UI_GUIDE](UI_GUIDE.md) | `src/app/globals.css`, `src/component/providers.tsx` |
| Safe testing, docs validation, AI usage benchmarks | [TESTING](TESTING.md) | `scripts/ai`, `scripts/e2e`, `compose.test.yml`, `.github/workflows/ci.yml` |
| Generated sources and AI scope | [REPOSITORY_AUDIT](REPOSITORY_AUDIT.md) | `tsconfig.json`, `AGENTS.md` |

## Project skills (load only what matches)

| Workflow | Skill |
| --- | --- |
| Market quotes, provider APIs, symbols, session data | `.agents/skills/molife-market-data/SKILL.md` |
| Admin management, access, users, global catalogs | `.agents/skills/molife-admin/SKILL.md` |
| App UI, visual fixes, accessibility | `.agents/skills/molife-ui/SKILL.md` |
| Report charts and date ranges | `.agents/skills/molife-reports/SKILL.md` |
| Financial writes, ledger, loans, lots | `.agents/skills/molife-financial-writes/SKILL.md` |
| Safe module extraction and source scope | `.agents/skills/molife-refactor/SKILL.md` |

Project skills under `.agents/skills/molife-*` are canonical; keep the corresponding `.claude/skills/molife-*` copies in sync for Claude Code. If automatic skill discovery is unavailable, open the matching SKILL.md directly. For refactoring boundaries see [MODULARIZATION](MODULARIZATION.md).

## Architecture

- Routes: `src/app/(app)`; usually thin wrappers over a feature view. Root layout: `src/app/layout.tsx`; authenticated app shell: `src/component/app-shell.tsx`; navigation: `src/component/bottom-nav.tsx`.
- Data: React Query shared options and invalidation in `src/utils/queries.ts`; HTTP wrapper in `src/utils/client.ts`; API routes in `src/app/api`.
- Domain types: `src/model`; pure rules and formatting: `src/utils`; DB/provider work: `src/server`; shared and feature UI: `src/component`.
- Database: `prisma/schema.prisma`, `prisma/migrations`, `src/server/prisma.ts`. Prisma client is generated, not handwritten.
- Auth boundary: `src/proxy.ts` (early cookie routing), `src/server/require-user.ts` (live DB role, enabled account, session version), `src/server/session.ts` (signed cookie). Admin is a separate desktop route `src/app/admin/page.tsx`, not part of the phone shell. Keep user-scoped queries.
- Stack: Next.js App Router, TypeScript, React Query, Prisma, Tailwind, Chart.js, date-fns-jalali, Lucide. See `package.json` for actual versions.
- Existing docs: `docs/APP.md` is an aligned product overview; session/push references are linked in the relevant guides.

## Efficient workflow

1. Check `git status --short` / current diff if this is a Git checkout. Find the feature in the table.
2. Locate a symbol with targeted `rg -n 'symbol' src/component/markets src/utils/market-pages.ts` (adapt paths); read its imports and relevant code range, then its nearest tests.
3. Edit the smallest coherent boundary. Expand only if data flow or shared invariants require it.
4. `npm test -- src/utils/format.test.ts` is an example of a focused test; use the tests in each guide. `npx tsc --noEmit` for TS edits; broader tests for shared changes.
5. Check changed files and summarize verification, known issues and limits. If a path or documented invariant changed, update the relevant small guide, then run `npm run docs:sync`. `npm run build` includes migration deploy; use `npm run build:check` for a safe local Next.js build/prerender check without touching the database.

Do not read generated client, full lockfile, all brochures/skills, large logs, build output or duplicate sources for routine tasks. Avoid unneeded environment/secret reads.
