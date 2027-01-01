# Assets / portfolio

Route `/assets` delegates to `src/component/assets/assets-view.tsx`.

| Task | Read first |
| --- | --- |
| Summary / grouping / saved order | `src/component/assets/use-asset-portfolio.ts`, `src/component/assets/asset-portfolio-summary.tsx`, `src/component/assets/asset-group-list.tsx` |
| Page / card / details | `src/component/assets/assets-view.tsx`, `src/component/assets/asset-group-card.tsx` |
| Form and drawer lifecycle / create-edit-delete mutations | `src/component/assets/use-asset-management.ts`, `src/component/assets/use-asset-mutations.ts` |
| Add/edit/delete / purchase lots | `src/component/assets/asset-add-drawer.tsx`, `src/component/assets/asset-edit-drawer.tsx`, `src/component/assets/asset-delete-drawer.tsx`, `src/component/assets/asset-form-fields.tsx` |
| Quantity label, cash account, grouping | `src/utils/assets.ts`, `src/model/asset.ts` |
| Allocation chart / symbol vs category | `src/component/assets/asset-allocation-drawer.tsx`, `src/utils/asset-allocation.ts` |
| Price / cost / profit | `src/utils/asset-math.ts`, `src/app/api/assets/route.ts`, `src/app/api/assets/[id]/route.ts` |

- Client uses shared `assetsQuery`, market catalog and quotes. Add symbols through existing catalog, not separate duplicate lists. Keep IDs, existing lots, units and optional cash-account names stable.
- Admin market visibility restricts new asset choices. Keep `inactiveItems` / `inactiveCategories` in the lookup used for existing holdings, icons, allocation and valuation; do not remove a holding because its symbol was archived. See [ADMIN](ADMIN.md).
- Cash quantity is a toman amount; online gold/silver and local metal grams, coins by coin, funds by shares, global gold/silver by ounce; use `assetUnit` / `formatAssetQuantity`. Do not label every asset as count.
- `assetValuationInToman` and `costAssetInToman` own current valuation/cost. Existing USD asset conversion uses the USDT quote; this is separate from gold/silver premium calculations, which use free-market USD. Do not change one to fix the other.
- Preserve stale/unavailable status and fallback quote behavior. Do not treat missing prices as genuine zero asset value. Use grouped purchase lots rather than losing transaction history.
- Allocation derived from groups' current value; protect division by zero, mobile drawing bounds and privacy. Do not add a portfolio history feature unless requested.
- Keep market quote details and alerts in market components; shared formatting, privacy and theme in [UI_GUIDE](UI_GUIDE.md).

Tests: `src/component/assets/assets-view.test.tsx`, `src/component/assets/use-asset-mutations.test.tsx`, `src/utils/assets.test.ts`, `src/utils/asset-math.test.ts`, `src/utils/asset-allocation.test.ts`, `src/component/assets/asset-form-fields.test.tsx`, `src/component/assets/asset-group-card.test.tsx`, `src/component/assets/asset-allocation-drawer.test.tsx`.
