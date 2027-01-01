# Reports / Jalali date ranges / bank-account history

UI label «گزارش»; route remains `/stats`. The balance card in the report scrolls to the shared `#report-chart` section; do not create a second independent reporting view.

| Task | Read first |
| --- | --- |
| Report data, totals, filters, category breakdown | `src/component/stats/stats-view.tsx`, `src/app/api/reports/route.ts`, `src/model/report.ts`, `src/utils/queries.ts` |
| Date picker / navigation / range calendar | `src/component/stats/report-date-picker.tsx`, `src/component/stats/report-date-navigator.tsx`, `src/component/stats/report-range-calendar.tsx`, `src/utils/report-range.ts`, `src/utils/jalali.ts` |
| Bar chart / delta / categories | `src/component/stats/report-bar-chart.tsx`, `src/component/stats/report-comparison.tsx`, `src/component/stats/category-tx-drawer.tsx`, `src/component/stats/report-sheet.tsx` |
| Bank-account history | `src/component/bank-accounts/account-transactions-view.tsx`, `src/utils/account-tx-range.ts`, `src/app/api/bank-accounts/[id]/transactions/route.ts` |
| Home summary / legacy stats | `src/component/home/home-summary.tsx`, `src/utils/home.ts`, `src/app/api/stats/route.ts`, `src/utils/stats.ts` |

- Shared report range helpers own start/end, previous ranges, Jalali date labels and bucket grouping. Day/week/month/year/custom must stay consistent; weeks start Saturday, use Persian calendar, not Gregorian month assumptions. Reuse shared picker in account history rather than a copy.
- `reportQuery` requests current + previous period; `src/server/report-where.ts` filters DB date ranges; `src/server/recorded-transactions.ts` filters recorded rows. Unpaid future installments/loans must not count as actual expense.
- Report has income/expense mode and account filter in the header drawer; category rows show total, count and share for the filtered period; category click opens detail drawer. Tapping chart bars shows exact amount without changing category groups. Preserve period comparison behavior (monthly/yearly), privacy masks and empty state.
- Comparison copy and compact layout live in `report-comparison.tsx`: spending less uses «هزینه‌هات کمتر شده و بیشتر سیو کردی.»; show only for month/year, and mask amount and percentage when privacy is on. Resolve historical category metadata from the shared category provider (see [TRANSACTIONS](TRANSACTIONS.md)).
- Chart font, responsive layout and number/unit ordering follow [UI_GUIDE](UI_GUIDE.md). Weekly view should fit mobile without horizontal scrolling.
- Tip: use `reportBuckets` and `shiftReportRange`; do not separate API date format from UI without updating both and testing boundary dates.

Tests: `src/utils/report-range.test.ts`, `src/utils/jalali.test.ts`, `src/utils/account-tx-range.test.ts`, `src/app/api/reports/route.test.ts`, `src/component/stats/stats-view.test.tsx`, `src/component/stats/report-comparison.test.tsx`, `src/component/stats/category-tx-drawer.test.tsx`, `src/component/bank-accounts/account-transactions-view.test.tsx`.
