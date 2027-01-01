# Home / transaction create, edit, delete / smart paste

| Task | Read first |
| --- | --- |
| Home summary / balance / goal | `src/component/home/home-view.tsx`, `src/component/home/home-summary.tsx`, `src/utils/home.ts`, `src/component/goal-progress.tsx` |
| Add transaction / steps | `src/component/add-transaction-drawer.tsx`, `src/component/transaction/use-add-transaction-flow.ts`, `src/component/transaction/add-tx-step-content.tsx`, `src/component/transaction/tx-details-step.tsx`, `src/utils/transaction-steps.ts`, `src/component/transaction` (open only the relevant step) |
| Edit/delete / transaction rows | `src/component/transaction/tx-edit-drawer.tsx`, `src/component/transaction/tx-delete-drawer.tsx`, `src/component/transaction/tx-row.tsx`, `src/component/transaction/use-tx-manage.tsx` |
| Categories | `src/component/transaction/tx-category-provider.tsx`, `src/utils/transaction-category.ts`, `src/utils/constants.ts`, `src/utils/category-colors.ts`, `src/server/transaction-categories.ts`, `src/app/api/transaction-categories/route.ts` |
| Admin-managed global categories | [ADMIN](ADMIN.md); `src/server/global-transaction-categories.ts`, `src/model/transaction-category.ts`, `src/component/tx-icon.tsx` |
| Smart paste / bank SMS parsing | `src/utils/sms-parser.ts`, `SMART_PASTE_INTEGRATION.md` |
| Smart paste drafts, selection, clipboard, confirmation | `src/component/transaction/use-smart-paste-flow.ts`, `src/component/transaction/smart-paste-draft.ts` |
| Smart paste navigation / card / picker / guide UI | `src/component/transaction/smart-paste-view.tsx`, `src/component/transaction/smart-paste-item-card.tsx`, `src/component/transaction/smart-paste-pickers.tsx`, `src/component/transaction/smart-paste-guide.tsx` |
| Offline creates and sync | [OFFLINE](OFFLINE.md) |
| Persistence / ledger | `src/app/api/transactions/route.ts`, `src/app/api/transactions/[id]/route.ts`, `src/server/tx-ledger.ts`, `src/utils/tx-ledger.ts`, `src/server/recorded-transactions.ts` |

- `/home` is home; add transaction drawer is the existing flow (/add redirects to home). Do not add a duplicate recent list or transaction-entry route for cosmetic changes.
- Use current transaction type, amount and Jalali date rules. Keep account/category selection and existing validation. For installment expenses in `TxDetailsStep`, post-transaction balance preview and insufficient-balance warnings use the first installment amount (`schedule[0].amount`). Default expense categories (`EXPENSE_CATEGORIES`) include `beautyHealth` (`زیبایی و سلامت`) and `charity` (`صدقه و نیکوکاری`), omit `other` (kept only for income/legacy fallback), and place `loan` and `installment` last. Do not infer the meaning of a new bank SMS format without examples/tests.
- The transaction-category endpoint has three distinct collections: personal `categories`, visible ordered global IDs in `builtIn`, and overridden/new global metadata in `global` (including hidden/archived). Resolve history labels/icons from the metadata; do not substitute the visible picker list or treat global IDs as personal. Keep automatic loan/installment categories available for recording.
- Transactions, paid loan installments and paid purchase installments share recorded-transaction/ledger rules. Financial writes must stay user-scoped, transactional and idempotent where retryable. Edit/delete must correctly reverse account effects.
- Use `invalidateTransactionQueries` in `src/utils/queries.ts` after mutations to refresh dependent reports, home, accounts and payment views. Do not add competing caches.
- For payments and deferred expenses see [ACCOUNTS_LOANS](ACCOUNTS_LOANS.md); for reporting [REPORTS](REPORTS.md).

Tests: `src/component/transaction/smart-paste-view.test.tsx`, `src/component/transaction/smart-paste-draft.test.ts`, `src/utils/transaction-steps.test.ts`, `src/utils/tx-ledger.test.ts`, `src/server/recorded-transactions.test.ts`, `src/utils/sms-parser.test.ts`, `src/component/transaction/tx-steps.test.tsx`, `src/component/home/home-summary.test.tsx`.
