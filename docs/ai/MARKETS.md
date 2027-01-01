# Markets — quotes, watchlist, funds, gold/silver

Routes: `/markets`, `/markets/gold` (hub), `/markets/gold/gold`, `/markets/gold/silver`, `/markets/currency`, `/markets/crypto`, `/markets/stocks`, `/markets/iran`, `/markets/calendar`.

## Locate the change

| Task | Read first |
| --- | --- |
| Market landing / category navigation | `src/component/markets/markets-view.tsx`, `src/component/markets/market-category-view.tsx`, `src/utils/market-pages.ts`, `src/component/markets/precious-metal-hub.tsx` |
| Category filtering / search / order / stock industries | `src/component/markets/market-category-sections.ts`, `src/component/markets/market-category-list.tsx` |
| Category data, ranking, quote visibility/cache/detail/refresh | `src/component/markets/use-market-category-data.ts`, `src/component/markets/use-market-category-quotes.ts` |
| Symbol cards / skeleton / watchlist | `src/component/markets/quote-row.tsx`, `src/component/markets/market-category-skeleton.tsx`, `src/utils/market-watchlist.ts`, `src/component/markets/market-add-drawer.tsx` |
| Detail drawer / save / alerts | `src/component/markets/market-detail-drawer.tsx`, `src/component/markets/market-detail-actions.tsx` |
| Symbol list/category/labels | `src/server/market-seed-catalog.ts`, `src/server/market-catalog.ts`, `src/model/market.ts`, `src/utils/market-catalog.ts`; specialized lists: `src/utils/iran-markets.ts`, `src/utils/currencies.ts`, `src/utils/online-silver-platforms.ts` |
| API failure / loading / live price | `src/server/markets.ts` (orchestration / cache), `src/server/market-quotes` (select provider below), `src/server/online-silver.ts`, `src/utils/queries.ts`, `src/utils/quote-ttl.ts`, `src/utils/use-visible-market-ids.ts` |
| Iran trading / funds | `src/server/iran-equities.ts`, `src/server/tsetmc-iran.ts`, `src/utils/iran-trading.ts`, `src/component/markets/iran-trading-details.tsx`, `src/utils/iran-market-groups.ts` |
| Historical data / ranking / chart | `src/server/market-returns.ts`, `src/utils/market-history.ts`, `src/utils/market-ranking.ts`, `src/component/markets/market-history-chart.tsx` |
| Bubble / NAV / implied dollar | `src/utils/gold-valuation.ts`, `src/component/markets/gold-bubble-card.tsx`, `src/component/markets/domestic-gold-details.tsx`, `src/server/gold-fund-metrics.ts`, `src/component/markets/gold-fund-details.tsx` |
| Services / fund composition | `src/utils/online-gold-platforms.ts`, `src/utils/online-silver-platforms.ts`, `src/component/markets/online-gold-details.tsx`, `src/utils/fund-allocations.ts`, `src/component/markets/market-description.tsx` |
| Sessions, lock, open time, premarket | `src/utils/market-session.ts`, `src/component/markets/market-session-info.tsx`, `src/app/api/markets/premarket/route.ts`; [Iran](../market-sessions-iran.md), [commodities](../market-sessions-commodities.md) |
| Economic calendar / crypto sentiment | `src/server/economic-calendar.ts`, `src/component/markets/economic-calendar-view.tsx`, `src/server/market-sentiment.ts` |

## Price flow / constraints

- Catalog seeds DB categories and symbols using stable IDs; existing user's assets/watchlist/alerts depend on those IDs. New online silver IDs are distinct from gold (`os_*`). Do not rename an ID or overwrite saved state.
- Admin visibility and ordering are overlays on the stable seed catalog; see [ADMIN](ADMIN.md). Public catalog exposes inactive entries for existing holdings/reference prices; hide inactive choices and categories in market browsing, but do not drop their identities or internal prices. Personal watchlist and ordering remain separate from admin defaults.
- Client `marketsQuery` → `POST /api/market/quotes` → `getMarketQuotes` → source-specific loaders; catalog endpoint `/api/markets/catalog`, history `/api/markets/returns`. Keep provider calls server-side. The quote route currently caps a batch at 80 IDs.
- `markets.ts` is the public quote facade: `remember`, `fallback`, `getMarketQuotes`, cache and dispatch. Provider-specific files under `src/server/market-quotes`:
  - `tgju.ts`: free-market FX, domestic gold/coins/silver; `TGJU_KEYS`, `loadTgjuQuotes`.
  - `crypto.ts`: CoinGecko, crypto Yahoo mappings, Tabdeal/Wallex/Bitpin USDT.
  - `stocks.ts`: Yahoo/Finnhub US prices and premarket.
  - `commodities.ts`: global metals/oil, TradingView, Gold API, Treasury fallback.
  - `online-gold.ts`: Iranian online gold loaders, cookies and platform parsing; online silver stays in `src/server/online-silver.ts`.
  - `iran.ts`: TSETMC market watch, Shakhesban pagination and Iranian equities/fund fallback.
  - `shared.ts`, `types.ts`: shared HTTP, concurrency, numeric conversion and quote contract.
- Data tables: `src/server/tsetmc-iran/instrument-ids.ts` and `src/server/tsetmc-iran/instrument-codes.ts`; `src/utils/iran-markets/stocks.ts` and `src/utils/iran-markets/funds.ts`. Existing public entrypoints are preserved. Descriptions are grouped by asset class in `src/utils/market-descriptions`.
- Quotes use typed units (toman / USD / percent / point). TGJU rials convert once to toman using `currencyQuoteDivisor`; platform silver prices are already toman/gram. Never convert blindly. Keep quote timestamps, stale state, actual provider provenance; do not invent high/low, returns or missing values. Use cache/visibility policies and reuse existing endpoints.
- Gold hub shows no symbols until search; gold and silver subpages have separate groups. Silver page includes local 999 silver, online silver and silver funds; gold page has online gold, coins/gold and gold funds. The hub uses the same section builder for its category labels and symbol counts.
- Header premium: gold uses `gold18`, `gold`, `fx_usd`; silver uses `silver999` (TGJU reference), `silver` (global ounce), `fx_usd`. Missing/stale reference intentionally yields no computed value. If blank, inspect each requested quote, source key, unit and stale flag; do not substitute USDT, a fair-value calculation for actual market price, or zero. Silver reference live availability is not established by unit tests. Fund premium is closing price vs NAV where available, not physical-metal premium.
- Keep existing market history periods; do not reintroduce a daily tab unless requested.
- For price alerts, reuse market IDs and existing notification flow; see [PROFILE](PROFILE.md). For portfolio value, see [ASSETS](ASSETS.md).

## Focused tests

- Public facade/provider integration: `src/server/market-quotes.test.ts`.
- Sources/catalog: `src/server/online-silver.test.ts`, `src/server/iran-trading-quotes.test.ts`, `src/utils/markets.test.ts`, `src/utils/precious-metals.test.ts`.
- Premium/returns: `src/utils/gold-valuation.test.ts`, `src/server/gold-fund-metrics.test.ts`, `src/component/markets/gold-bubble-card.test.tsx`, `src/server/market-returns.test.ts`.
- UI/session: `src/component/markets/market-category-sections.test.ts`, `src/component/markets/precious-metal-view.test.tsx`, `src/component/markets/quote-row.test.tsx`, `src/component/markets/market-description.test.tsx`, `src/utils/market-session.test.ts`, `src/utils/quote-ttl.test.ts`.
