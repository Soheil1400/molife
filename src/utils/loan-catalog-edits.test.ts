import { describe, expect, it } from "vitest";
import { COLLATERAL_OFFERS } from "./collateral-loans";
import { collateralLoanEdit, editedCollateralOffers, parseLoanEdit } from "./loan-catalog-edits";

describe("loan override validation", () => {
  const original = COLLATERAL_OFFERS[0];
  const draft = collateralLoanEdit(original);
  it("round-trips existing collateral terms and changes only editable fields", () => {
    expect(parseLoanEdit("collateralOffer", draft)).toEqual(draft);
    const metadata = { ...draft, name: { fa: "طرح جدید", en: "New plan" }, categories: ["silver"], amount: { fa: "", en: "" } };
    const updated = editedCollateralOffers([{ itemId: original.id, state: "visible", sortOrder: null, metadata }])[0];
    expect(updated).toMatchObject({ id: original.id, brand: original.brand, name: metadata.name, categories: ["silver"] });
    expect(updated.amount).toBeUndefined();
  });
  it("rejects malicious URLs and invalid categories", () => {
    expect(parseLoanEdit("collateralOffer", { ...draft, source: "javascript:alert(1)" })).toBeNull();
    expect(parseLoanEdit("collateralOffer", { ...draft, categories: ["unknown"] })).toBeNull();
  });
});
