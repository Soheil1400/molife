import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CategoryTxDrawer } from "@/component/stats/category-tx-drawer";
import { t } from "@/utils/i18n";
import type { HomeTx } from "@/model/query";
import type { ReactNode } from "react";

const dict = t("fa");

afterEach(() => {
  cleanup();
});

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

function renderDrawer(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("CategoryTxDrawer", () => {
  it("lists the category transactions", () => {
    renderDrawer(
      <CategoryTxDrawer
        visible
        category="daily"
        total={40000}
        transactions={[tx]}
        loading={false}
        locale="fa"
        dict={dict}
        onClose={() => undefined}
      />,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(dict.daily)).toBeInTheDocument();
    expect(screen.getByText("نان")).toBeInTheDocument();
    expect(screen.getByText(dict.categoryTransactions)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: dict.editTransaction })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: dict.delete })).toBeInTheDocument();
  });

  it("allows date editing and reversal but not deletion for an installment", () => {
    renderDrawer(
      <CategoryTxDrawer
        visible
        category="daily"
        total={1250000}
        transactions={[
          {
            ...tx,
            name: "تست",
            provider: "snapp",
            installmentPlanId: "plan-1",
            installmentIndex: 1,
            installmentCount: 4,
          },
        ]}
        loading={false}
        locale="fa"
        dict={dict}
        onClose={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: dict.editTransaction })).toBeEnabled();
    expect(screen.queryByRole("button", { name: dict.delete })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "بازگرداندن پرداخت" })).toBeEnabled();
  });

  it("masks the drawer total and transaction amount and disables amount editing when private", () => {
    renderDrawer(
      <CategoryTxDrawer visible category="daily" total={40000} transactions={[tx]} loading={false}
        locale="fa" dict={dict} hidden onClose={() => undefined} />,
    );
    expect(screen.getAllByText("••••••")).toHaveLength(2);
    expect(screen.queryByText("۴۰٬۰۰۰ تومان")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: dict.editTransaction })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: dict.delete })).not.toBeInTheDocument();
  });

  it("closes from the overlay", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderDrawer(
      <CategoryTxDrawer
        visible
        category="daily"
        total={40000}
        transactions={[tx]}
        loading={false}
        locale="fa"
        dict={dict}
        onClose={onClose}
      />,
    );
    await user.click(screen.getByRole("button", { name: dict.cancel }));
    expect(onClose).toHaveBeenCalled();
  });
});
