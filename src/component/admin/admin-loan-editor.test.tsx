import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { AdminLoanEditor } from "./admin-loan-editor";
import { collateralLoanEdit } from "@/utils/loan-catalog-edits";
import { COLLATERAL_OFFERS } from "@/utils/collateral-loans";

beforeEach(() => {
  if (!HTMLDialogElement.prototype.showModal) Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, writable: true, value: () => {} });
  if (!HTMLDialogElement.prototype.close) Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, writable: true, value: () => {} });
  vi.spyOn(HTMLDialogElement.prototype, "showModal").mockImplementation(function (this: HTMLDialogElement) { this.setAttribute("open", ""); });
  vi.spyOn(HTMLDialogElement.prototype, "close").mockImplementation(function (this: HTMLDialogElement) { this.removeAttribute("open"); });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("loan guide admin editor", () => {
  it("opens a loan category modal and preserves bilingual labels on save", () => {
    const onSave = vi.fn();
    render(<AdminLoanEditor initial={{ type: "category", fa: "طلا", en: "Gold" }} pending={false} onClose={vi.fn()} onSave={onSave} />);
    const dialog = screen.getByRole("dialog", { name: "ویرایش دسته وام وثیقه‌ای" });
    expect(dialog).toHaveAttribute("open");
    fireEvent.change(within(dialog).getByLabelText("نام دسته (فارسی)"), { target: { value: "طلای دیجیتال" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "ذخیره" }));
    expect(onSave).toHaveBeenCalledWith({ type: "category", fa: "طلای دیجیتال", en: "Gold" });
  });

  it("does not let collateral membership become empty", () => {
    const offer = collateralLoanEdit(COLLATERAL_OFFERS[0]);
    const onSave = vi.fn();
    render(<AdminLoanEditor initial={offer} pending={false} onClose={vi.fn()} onSave={onSave} />);
    const dialog = screen.getByRole("dialog", { name: "جزئیات و ویرایش وام" });
    const checked = within(dialog).getAllByRole("checkbox").filter(input => (input as HTMLInputElement).checked);
    expect(checked.length).toBeGreaterThan(0);
    for (const checkbox of checked) fireEvent.click(checkbox);
    expect(within(dialog).getByRole("button", { name: "ذخیره" })).toBeDisabled();
    expect(onSave).not.toHaveBeenCalled();
  });
});
