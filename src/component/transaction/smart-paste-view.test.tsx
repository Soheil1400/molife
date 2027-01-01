import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SmartPasteView } from "./smart-paste-view";
import { t } from "@/utils/i18n";
import type { BankAccountRecord } from "@/model/bank-account";

vi.mock("@/utils/use-loan-catalog", () => ({ useLoanCatalog: () => ({ bankLabel: (id: string) => id, bankLogo: () => "" }) }));
vi.mock("@/component/providers", () => ({ useApp: () => ({ dict: t("fa"), locale: "fa" }) }));
const today = { year: 1405, month: 10, day: 6 };
const dict = t("fa");
const account = (id: string, bankSlug: string, isDefault = false): BankAccountRecord =>
  ({ id, bankSlug, name: id, balance: "1000000", lastFourDigits: null, isDefault, sortOrder: 0 });
const accounts = [account("حساب پیش‌فرض", "melli", true), account("حساب بلو", "blu")];
const sms = `بلو
برداشت پول
کاربر عزیز، 7,500,000ریال از حساب شما پرید.
موجودی: 113,787,052 ریال
۱۲:۴۶
۱۴۰۵.۱۰.۰۳`;
const second = `10.9209311.1
-385,240,000
10/04_12:52
مانده: 169`;
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Smart Paste confirmation", () => {
  it("matches the bank, keeps draft overrides across slides and saves only selected valid items", async () => {
    const onSaveBatch = vi.fn(async (_items: import("./smart-paste-view").SmartPasteSaveItem[]) => { void _items; });
    render(<SmartPasteView today={today} accounts={accounts} dict={dict} onBack={vi.fn()} onSaveBatch={onSaveBatch} />);
    fireEvent.change(screen.getByLabelText("متن پیامک‌ها"), { target: { value: sms + "\n\n" + second } });
    const names = screen.getAllByLabelText(dict.txName);
    expect(names).toHaveLength(2);
    expect(screen.getByText("حساب بلو")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /ثبت همه/ })).toBeDisabled();
    fireEvent.change(names[0], { target: { value: "  خرید آزمایشی  " } });
    // The second draft's unnamed selection is intentionally excluded.
    const toggle = names[1].closest(".space-y-3")?.parentElement?.querySelector("button");
    expect(toggle).toBeTruthy();
    fireEvent.click(toggle!);
    fireEvent.click(screen.getByRole("button", { name: /حساب بلو/ }));
    fireEvent.click(screen.getByRole("button", { name: /حساب پیش‌فرض/ }));
    expect(screen.getAllByLabelText(dict.txName)[0]).toHaveValue("  خرید آزمایشی  ");
    fireEvent.click(screen.getAllByRole("button", { name: dict.daily })[0]);
    fireEvent.click(screen.getByRole("button", { name: dict.transport }));
    fireEvent.click(screen.getByRole("button", { name: "ثبت تراکنش" }));
    await waitFor(() => expect(onSaveBatch).toHaveBeenCalledTimes(1));
    expect(onSaveBatch.mock.calls[0]).toEqual([[expect.objectContaining({
      accountId: "حساب پیش‌فرض", amount: 750000, category: "transport", title: "خرید آزمایشی", selected: true,
    })]]);
    await waitFor(() => expect(screen.getByLabelText("متن پیامک‌ها")).toHaveValue(""));
  });

  it("keeps the entered message on the guide slide and clears all drafts on demand", () => {
    render(<SmartPasteView today={today} dict={dict} onBack={vi.fn()} onSaveBatch={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("متن پیامک‌ها"), { target: { value: sms } });
    fireEvent.click(screen.getByRole("button", { name: "راهنمای ثبت هوشمند" }));
    fireEvent.click(screen.getByRole("button", { name: "iOS (آیفون)" }));
    expect(screen.getByText(/اتوماسیون سریع/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: dict.back }));
    expect(screen.getByLabelText("متن پیامک‌ها")).toHaveValue(sms);
    fireEvent.click(screen.getByRole("button", { name: "پاک کردن متن" }));
    expect(screen.queryByLabelText(dict.txName)).not.toBeInTheDocument();
  });
});
