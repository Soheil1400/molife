---
name: molife-financial-writes
description: Implement or debug Molife transactions, bank accounts, loans, installments, debts, purchase lots and related financial mutations, ledger balances and recording.
---

# Financial mutations

Use the relevant guide only: `docs/ai/TRANSACTIONS.md`, `docs/ai/ACCOUNTS_LOANS.md` or `docs/ai/ASSETS.md`.

Public loan guide metadata and admin catalog management are not user financial writes; use molife-admin for those tasks.

1. Trace the existing UI mutation to its API route and domain helpers. Verify user scoping, ownership, validation, atomicity and retry/idempotency behavior.
2. Preserve account ledger effects when creating, editing, removing or paying. Scheduled unpaid expenses are distinct from recorded expenses; a payment must not create a duplicate record. Preserve due dates and payment dates. For assets preserve market IDs, quantity units and purchase lots.
3. Reuse existing shared query invalidation and date/amount normalization. Avoid schema changes for presentation fixes.
4. Test failure and repeated submission paths when persistence changes, including ledger reversal where applicable. Use mocked/test DB data only. Run relevant route/domain tests and TypeScript.

Do not run a migration against an unknown database. Keep API contracts and authorization intact.
