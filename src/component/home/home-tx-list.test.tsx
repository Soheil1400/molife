import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomeTxList } from "@/component/home/home-tx-list";
import { t } from "@/utils/i18n";
import type { HomeTx } from "@/model/query";

const dict = t("fa");

describe("HomeTxList", () => {
  it("shows the empty state", () => {
    render(<HomeTxList transactions={[]} locale="fa" dict={dict} />);
    expect(screen.getByText(dict.recent)).toBeInTheDocument();
    expect(screen.getByText(dict.emptyTx)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: dict.seeAll })).toHaveAttribute("href", "/stats");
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
    };
    render(<HomeTxList transactions={[tx]} locale="fa" dict={dict} />);
    expect(screen.getByText("نان")).toBeInTheDocument();
    expect(screen.getByText(/خرید روزانه/)).toBeInTheDocument();
  });
});
