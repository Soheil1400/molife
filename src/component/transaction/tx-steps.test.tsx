import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TxPayMethodStep } from "@/component/transaction/tx-pay-method-step";
import { TxTypeStep } from "@/component/transaction/tx-type-step";
import { Snackbar } from "@/component/snackbar";
import { t } from "@/utils/i18n";

const dict = t("fa");

afterEach(() => {
  cleanup();
});

describe("transaction steps", () => {
  it("lets the user pick expense or income", async () => {
    const user = userEvent.setup();
    const onExpense = vi.fn();
    const onIncome = vi.fn();
    const onTransfer = vi.fn();
    render(<TxTypeStep dict={dict} onExpense={onExpense} onIncome={onIncome} onTransfer={onTransfer} />);
    await user.click(screen.getByRole("button", { name: dict.expense }));
    await user.click(screen.getByRole("button", { name: dict.income }));
    await user.click(screen.getByRole("button", { name: dict.transferBetweenAccounts }));
    expect(onExpense).toHaveBeenCalledOnce();
    expect(onIncome).toHaveBeenCalledOnce();
    expect(onTransfer).toHaveBeenCalledOnce();
  });

  it("lets the user pick cash or installment", async () => {
    const user = userEvent.setup();
    const onCash = vi.fn();
    const onInstallment = vi.fn();
    render(
      <TxPayMethodStep dict={dict} onCash={onCash} onInstallment={onInstallment} />,
    );
    await user.click(screen.getByRole("button", { name: dict.cashPay }));
    await user.click(screen.getByRole("button", { name: dict.installmentPay }));
    expect(onCash).toHaveBeenCalledOnce();
    expect(onInstallment).toHaveBeenCalledOnce();
  });

  it("announces snackbar messages", () => {
    render(<Snackbar snack={{ text: dict.txAdded, tone: "ok" }} />);
    expect(screen.getByRole("status")).toHaveTextContent(dict.txAdded);
    expect(screen.getByRole("status")).toHaveAttribute("data-tone", "ok");
  });

  it("uses warning and error snackbar tones", () => {
    const { rerender } = render(<Snackbar snack={{ text: dict.required, tone: "warn" }} />);
    expect(screen.getByRole("status")).toHaveAttribute("data-tone", "warn");
    rerender(<Snackbar snack={{ text: dict.error, tone: "err" }} />);
    expect(screen.getByRole("status")).toHaveAttribute("data-tone", "err");
  });
});
