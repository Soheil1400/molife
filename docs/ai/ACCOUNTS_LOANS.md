# Bank accounts / installments / loans / debts

| Task | Read first |
| --- | --- |
| Bank accounts and account cards | `src/component/bank-accounts/bank-accounts-view.tsx`, `src/component/bank-accounts/bank-card.tsx`, `src/component/bank-accounts/bank-account-dialog.tsx`, `src/server/bank-accounts.ts`, `src/utils/bank-accounts.ts` |
| Bank logos / brands | `src/utils/bank-brands.ts`, `src/component/bank-accounts/bank-logo.tsx`, `src/component/bank-icon.tsx` |
| Account history dates | [REPORTS](REPORTS.md) |
| Loans / loan schedule | `src/component/loans/loans-view.tsx`, `src/component/loans/loan-add-drawer.tsx`, `src/component/loans/loan-month-card.tsx`, `src/utils/loans.ts`, `src/utils/loan-groups.ts`, `src/utils/loan-status.ts` |
| Loan guide/catalog | `src/component/loans/loan-guide-view.tsx`, `src/component/loans/loan-guide.tsx`, `src/server/loan-catalog.ts`, `src/server/loan-seed-catalog.ts` |
| Purchase installments | `src/component/installments/installments-view.tsx`, `src/component/installments/installment-month-card.tsx`, `src/utils/installments.ts`, `src/utils/installment-status.ts`, `src/utils/installment-groups.ts` |
| Debt / receivable | `src/component/debts/debts-view.tsx`, `src/component/debts/debt-dialog.tsx`, `src/component/debts/debt-month-card.tsx`, `src/utils/debts.ts`, `src/app/api/debts/route.ts` |
| Pay-installment / account selection | `src/app/api/loans/installments/[id]/pay/route.ts`, `src/app/api/installments/[id]/pay/route.ts`, `src/component/payment-account-drawer.tsx`, `src/server/payment-account.ts` |

- API routes under `src/app/api/bank-accounts`, `src/app/api/loans`, `src/app/api/installments`, `src/app/api/debts`. Schema is `prisma/schema.prisma`; requireUser and user scoping are mandatory.
- A loan/installment schedule row becomes a recorded expense on payment; keep original due date and paid date. Existing conditional update + DB transaction prevents double expenses/ledger changes on repeat clicks. Do not replace with a second created expense.
- Ledger deltas from `src/server/tx-ledger.ts` and `src/utils/tx-ledger.ts`; recorded vs scheduled filtering in `src/server/recorded-transactions.ts`. Preserve correct balance when adding/editing/deleting and refresh shared queries after mutations.
- Payment row layout: compact paid action and separate due/overdue status, match adjacent component controls; use semantic income/danger colors and privacy masking. Reminder scheduling see [PROFILE](PROFILE.md).

Tests: `src/app/api/loans/installments/[id]/pay/route.test.ts`, `src/app/api/installments/[id]/pay/route.test.ts`, `src/component/loans/loan-month-card.test.tsx`, `src/component/loans/loans-view.test.tsx`, `src/component/installments/installment-month-card.test.tsx`, `src/utils/loans.test.ts`, `src/utils/bank-accounts.test.ts`, `src/utils/debts.test.ts`.
