import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AssetFormFields } from "./asset-form-fields";
import { cashAccountName, cashAssetName } from "@/utils/assets";
import { t } from "@/utils/i18n";

afterEach(cleanup);
const props = {
  label: "نقد", type: "cash", quantity: "1000", accountName: "", buyPrice: "", error: "",
  locale: "fa" as const, dict: t("fa"), onQuantity: vi.fn(), onBuyPrice: vi.fn(), onAccountName: vi.fn(), onSubmit: vi.fn(),
};
describe("cash accounts", () => {
  it("offers a non-required account field only for cash", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<AssetFormFields {...props} />);
    const input = screen.getByRole("textbox", { name: "حساب (اختیاری)" });
    expect(input).not.toBeRequired();
    await user.type(input, "م");
    expect(props.onAccountName).toHaveBeenCalledWith("م");
    rerender(<AssetFormFields {...props} type="gold18" />);
    expect(screen.queryByRole("textbox", { name: "حساب (اختیاری)" })).not.toBeInTheDocument();
  });
  it("preserves account names and supports legacy or empty cash names", () => {
    expect(cashAssetName("  حساب ملت  ")).toBe("حساب ملت");
    expect(cashAssetName("  ")).toBe("cash");
    expect(cashAccountName("حساب ملت")).toBe("حساب ملت");
    for (const name of ["Cash", "cash", "نقد", ""]) expect(cashAccountName(name)).toBe("");
  });
});
