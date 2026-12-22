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
