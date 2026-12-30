---
name: molife-reports
description: Develop Molife reports, bar charts, comparison and category breakdowns, Jalali date pickers, and financial account transaction-history filters.
---

# Reports and dates

Read `docs/ai/REPORTS.md`. Start in the existing report or account-history component and shared `src/utils/report-range.ts` helpers.

1. Keep day/week/month/year/custom periods consistent in picker, API, previous range, labels, and filters. Persian weeks start Saturday; use Jalali month/year boundaries and shared helpers.
2. Use recorded transactions only. Apply account and mode filters consistently across summary, bar chart, category counts/shares and detail drawer. Prevent privacy leaks. Reuse the current chart and calendar rather than creating a parallel version.
3. Preserve report comparison in monthly/yearly views and exact-amount bar interactions. Check empty periods, previous period navigation, custom range and mobile layout.
4. Run relevant tests from REPORTS.md (range, Jalali, report API, report view, account history as applicable) and TypeScript.

If changing financial persistence itself, follow the molife-financial-writes skill.
