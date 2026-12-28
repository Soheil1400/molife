# Bank accounts / installments / loans / debts

| Task | Read first |
| --- | --- |
| Bank accounts and account cards | `src/component/bank-accounts/bank-accounts-view.tsx`, `src/component/bank-accounts/bank-card.tsx`, `src/component/bank-accounts/bank-account-dialog.tsx`, `src/server/bank-accounts.ts`, `src/utils/bank-accounts.ts` |
| Bank logos / brands | `src/utils/bank-brands.ts`, `src/component/bank-accounts/bank-logo.tsx`, `src/component/bank-icon.tsx` |
| Account history dates | [REPORTS](REPORTS.md) |
| Loan landing / active count | `src/component/loans/loan-hub.tsx`, `src/app/(app)/loans/page.tsx` |
| Loans / loan schedule | `src/component/loans/loans-view.tsx`, `src/component/loans/loan-add-drawer.tsx`, `src/component/loans/loan-month-card.tsx`, `src/utils/loans.ts`, `src/utils/loan-groups.ts`, `src/utils/loan-status.ts` |
| Collateral guide / public plan catalog | `src/component/loans/collateral-guide.tsx`, `src/utils/collateral-loans.ts`, `src/app/(app)/loans/collateral` |
| Loan guide/catalog | `src/component/loans/loan-guide-view.tsx`, `src/component/loans/loan-guide.tsx`, `src/server/loan-catalog.ts`, `src/server/loan-seed-catalog.ts` |
| Purchase installments | `src/component/installments/installments-view.tsx`, `src/component/installments/installment-month-card.tsx`, `src/utils/installments.ts`, `src/utils/installment-status.ts`, `src/utils/installment-groups.ts` |
| Debt / receivable | `src/component/debts/debts-view.tsx`, `src/component/debts/debt-dialog.tsx`, `src/component/debts/debt-month-card.tsx`, `src/utils/debts.ts`, `src/app/api/debts/route.ts` |
| Pay-installment / account selection | `src/app/api/loans/installments/[id]/pay/route.ts`, `src/app/api/installments/[id]/pay/route.ts`, `src/component/payment-account-drawer.tsx`, `src/server/payment-account.ts` |

- Loan routes: `/loans` is the menu, `/loans/active` contains existing schedules, add and history, `/loans/guide` is the catalog. Count distinct loan plan IDs with unpaid installments, not individual installments. Keep history reachable after repayment and guide/notification links directed to the active route where appropriate.
- Collateral guide: five category routes under `/loans/collateral`; one typed catalog with unique offer IDs, multiple collateral categories, bilingual labels and source/evidence per plan. Missing fields are unknown, not zero. Never conflate purchase credit, trade-only leverage, tokenized metal, and physical-metal collateral. Do not copy catalog offers into user loans automatically. Existing local logos are preferred; remote site icons have a local text fallback.
- API routes under `src/app/api/bank-accounts`, `src/app/api/loans`, `src/app/api/installments`, `src/app/api/debts`. Schema is `prisma/schema.prisma`; requireUser and user scoping are mandatory.
- A loan/installment schedule row becomes a recorded expense on payment; keep original due date and paid date. Existing conditional update + DB transaction prevents double expenses/ledger changes on repeat clicks. Do not replace with a second created expense.
- Ledger deltas from `src/server/tx-ledger.ts` and `src/utils/tx-ledger.ts`; recorded vs scheduled filtering in `src/server/recorded-transactions.ts`. Preserve correct balance when adding/editing/deleting and refresh shared queries after mutations.
- Payment row layout: compact paid action and separate due/overdue status, match adjacent component controls; use semantic income/danger colors and privacy masking. Reminder scheduling see [PROFILE](PROFILE.md).

Tests: `src/app/api/loans/installments/[id]/pay/route.test.ts`, `src/app/api/installments/[id]/pay/route.test.ts`, `src/component/loans/loan-month-card.test.tsx`, `src/component/loans/loans-view.test.tsx`, `src/component/installments/installment-month-card.test.tsx`, `src/utils/loans.test.ts`, `src/utils/bank-accounts.test.ts`, `src/utils/debts.test.ts`.

Collateral logo provenance (bundled assets in `public/brands/collateral/`): Charisma (https://virgool.io/invest/charisma), Bitpin (https://cryptobaz.io/userfiles/files/exchanges-logo/bitpin-logo1.png), Vency (https://vamgard.org/vam/vam-bedone-zamen-vency), Nobitex (https://commons.wikimedia.org/wiki/File:Nobitex_Logo.png), Wallex (https://khanesarmaye.com/exchange/wallex/), OMPFinex (https://walletscrutiny.com/android/com.ompfinex.app/), AbanTether (https://khanesarmaye.com/best-crypto-exchanges-for-buying-tether/), Bit24 (https://brandfetch.com/bit24.cash), Ramzinex (https://digiato.com/iran-technology-news/ramzinex-rebrand-new-visual-identity), Firouzeh (https://en.wikipedia.org/wiki/Turquoise_Partners), CSD and Vipad (public official social-profile images). Logo images are brand identifiers; keep the fallback for unavailable images.
