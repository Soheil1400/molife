import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it } from "vitest";
import { HomeTxList } from "@/component/home/home-tx-list";
import { t } from "@/utils/i18n";
import type { HomeTx } from "@/model/query";
import type { ReactNode } from "react";

const dict = t("fa");

afterEach(() => {
  cleanup();
});

function renderList(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("HomeTxList", () => {
  it("shows the empty state", () => {
    renderList(<HomeTxList transactions={[]} locale="fa" dict={dict} />);
    expect(screen.getByText(dict.recent)).toBeInTheDocument();
    expect(screen.getByText(dict.emptyTx)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: dict.seeAll })).toHaveAttribute("href", "/stats");
  });

  it("allows regular transaction deletion but only date editing and payment reversal for loans", () => {
    const regular: HomeTx = {
      id: "1",
      type: "expense",
      name: "نان",
      amount: 40000,
      category: "daily",
      jalaliYear: 1405,
      jalaliMonth: 10,
      jalaliDay: 2,
      provider: null,
      installmentIndex: null,
      installmentCount: null,
      loanPlanId: null,
    };
    const loan: HomeTx = {
      ...regular,
      id: "2",
      name: "بلوبانک",
      category: "loan",
      provider: "blubank",
      loanPlanId: "loan-1",
    };
    renderList(<HomeTxList transactions={[regular, loan]} locale="fa" dict={dict} />);
    const editButtons = screen.getAllByRole("button", { name: dict.editTransaction });
    const deleteButtons = screen.getAllByRole("button", { name: dict.delete });
    expect(editButtons).toHaveLength(2);
    expect(deleteButtons).toHaveLength(1);
    expect(editButtons[0]).toBeEnabled();
    expect(deleteButtons[0]).toBeEnabled();
    expect(editButtons[1]).toBeEnabled();
    expect(screen.getByRole("button", { name: "بازگرداندن پرداخت" })).toBeEnabled();
  });

  it("renders a transaction row", () => {
    const tx: HomeTx = {
      id: "1",
      type: "expense",
      name: "نان",
      amount: 40000,
      category: "daily",
      jalaliYear: 1405,
      jalaliMonth: 10,
      jalaliDay: 2,
      provider: null,
      installmentIndex: null,
      installmentCount: null,
      loanPlanId: null,
    };
    renderList(<HomeTxList transactions={[tx]} locale="fa" dict={dict} />);
    expect(screen.getByText("نان")).toBeInTheDocument();
    expect(screen.getByText(/خرید روزانه/)).toBeInTheDocument();
  });
});
