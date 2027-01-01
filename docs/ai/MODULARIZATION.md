# Incremental modularization

Goal: reduce the source that must be opened for routine AI-assisted changes, while preserving APIs and runtime behavior. Use the existing entrypoints at feature boundaries. No new dependencies, routes or database schema changes.

## Phase 1 — implemented

| Existing entrypoint | New focused modules |
| --- | --- |
| `src/server/markets.ts` | `src/server/market-quotes/`: stocks, crypto, tgju, iran, online-gold, commodities, shared helpers and types. Facade retains orchestration, caching and exports. |
| `src/server/tsetmc-iran.ts` | `src/server/tsetmc-iran/instrument-ids.ts`, `src/server/tsetmc-iran/instrument-codes.ts` (instrument ID vs numeric code). |
| `src/utils/market-descriptions.ts` | `src/utils/market-descriptions/`: crypto, stocks, commodities, domestic, leveraged, Iranian-stock industry descriptions and shared types. |
| `src/utils/iran-markets.ts` | `src/utils/iran-markets/stocks.ts` and `src/utils/iran-markets/funds.ts`. |
| `src/utils/i18n.ts` | `src/utils/i18n/fa.ts` and `src/utils/i18n/en.ts`. Public dictionary API retained. |

| `src/component/add-transaction-drawer.tsx` | `src/component/transaction/use-add-transaction-flow.ts` (step state, navigation, submit handlers) and `src/component/transaction/add-tx-step-content.tsx` (step switch renderer). Drawer entrypoint retains mount/height animations, Smart Paste overlay, account dialog, and snackbar. |

Keep provider modules independent of the public facade; avoid introducing reverse imports/cycles. Keep cache ownership with the original logical responsibility, and don't introduce a second cache just to split files. Data-only tables remain large where they represent a coherent collection; do not arbitrarily shard them.

## Phase 2 — implemented

| Existing entrypoint | New focused modules |
| --- | --- |
| `src/component/transaction/smart-paste-view.tsx` | `src/component/transaction/use-smart-paste-flow.ts` (draft selection, validation, clipboard, batch confirmation); `src/component/transaction/smart-paste-draft.ts` (types, account matching); `src/component/transaction/smart-paste-item-card.tsx`, `src/component/transaction/smart-paste-pickers.tsx`, `src/component/transaction/smart-paste-guide.tsx` (independent UI). Public save-item type is still exported from the entrypoint. |
| `src/component/assets/assets-view.tsx` | `src/component/assets/use-asset-portfolio.ts` (queries, grouping, total, saved order); `src/component/assets/use-asset-management.ts` (drawer state, form validation); `src/component/assets/use-asset-mutations.ts` (existing API writes/invalidation); `src/component/assets/asset-portfolio-summary.tsx`, `src/component/assets/asset-group-list.tsx` (summary/list). |
| `src/component/markets/market-category-view.tsx` | `src/component/markets/market-category-sections.ts` (pure catalog/search/industry derivation); `src/component/markets/use-market-category-data.ts` (catalog, Iran indices/equities, ranking); `src/component/markets/use-market-category-quotes.ts` (visible IDs, reference quotes, cache, refresh and details); `src/component/markets/market-category-list.tsx` (group/card rendering). |

Entry points preserve their existing public exports. Keep testing and maintenance focused on the appropriate module rather than opening all feature files. The extraction does not change SMS parsing, asset valuation rules, market API sources, quote request policies or persisted data.

## Verification

Run the nearest tests and TypeScript for each extraction. For shared pipelines run the whole test suite and distinguish pre-existing failures. Test with mocked providers; passing these tests does not establish live availability. Update this guide and the applicable feature guide when boundaries change. Measure token usage from actual comparable tasks if needed; file length is only a proxy for context savings.
