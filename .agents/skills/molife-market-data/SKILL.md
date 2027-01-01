---
name: molife-market-data
description: Develop and debug Molife market quotes, provider APIs, stale prices, symbol catalog, fund data, bubbles, market hours and premarket. Use for market data changes, including crypto, Iran stocks, gold, silver and currencies.
---

# Market data

Work in the Molife repository. Read `docs/ai/MARKETS.md` for current paths. Open only the relevant provider or component.

1. Locate the symbol ID, category, quote unit and provider route. For provider-specific issues start in `src/server/market-quotes/` (stocks, crypto, commodities, iran, tgju, online-gold) or `src/server/online-silver.ts`. For caching, orchestration and fallbacks start in `src/server/markets.ts`.
2. For admin visibility/order use molife-admin instead of rewriting seeds or quote providers. Preserve catalog IDs, provider precedence, original units, timestamps and last-good behavior. Check provider payloads before changing parsers. Do not treat unavailable values as zero or fabricate high/low data. Keep API credentials on the server.
3. For bubbles, verify each live reference and its units; use free-market USD for gold/silver valuation, not USDT. For sessions, verify the exchange calendar, timezone and exceptions. For UI follow `docs/ai/UI_GUIDE.md` only if needed.
4. Add or update a targeted mocked provider or utility regression test. Run the relevant tests listed in MARKETS.md and TypeScript. For changes to the common pipeline also run `src/server/market-quotes.test.ts`.

Report any unverified live provider behavior. Avoid whole-file reads of unrelated data tables or broad API changes.
