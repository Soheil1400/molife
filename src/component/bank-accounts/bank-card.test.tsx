import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BankCard } from "@/component/bank-accounts/bank-card";
import { t } from "@/utils/i18n";

afterEach(() => cleanup());

const account = {
  id: "1",
  bankSlug: "mellat",
  name: "کارت حقوق",
  balance: "2500000",
  lastFourDigits: "1234",
  isDefault: true,
  sortOrder: 0,
};

describe("BankCard", () => {
  it("shows the account name, bank, last four digits, and default badge", () => {
    const onOpen = vi.fn();
    render(
      <BankCard
        account={account}
        locale="fa"
        dict={t("fa")}
        hidden={false}
        onOpen={onOpen}
      />,
    );
    expect(screen.getByText("کارت حقوق")).toBeInTheDocument();
    expect(screen.getByText(/بانک ملت/)).toBeInTheDocument();
    expect(screen.getByText("حساب پیش‌فرض")).toBeInTheDocument();
    expect(screen.getByText(/۱۲۳۴/)).toBeInTheDocument();
    expect(screen.getByText(/۲٬۵۰۰٬۰۰۰/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "حذف حساب" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /ویرایش حساب/ }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("masks the balance when privacy mode is on", () => {
    render(
      <BankCard
        account={account}
        locale="fa"
        dict={t("fa")}
        hidden
        onOpen={vi.fn()}
      />,
    );
    expect(screen.getByText("••••••")).toBeInTheDocument();
    expect(screen.queryByText(/۲٬۵۰۰٬۰۰۰/)).not.toBeInTheDocument();
  });
});
