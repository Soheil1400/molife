import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StatsModeToggle } from "@/component/stats/stats-mode-toggle";
import { StatsSummary } from "@/component/stats/stats-summary";
import { t } from "@/utils/i18n";
import type { StatsResponse } from "@/model/query";

const dict = t("fa");

describe("stats UI", () => {
  it("switches between income and expense", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<StatsModeToggle mode="expense" dict={dict} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: dict.income }));
    expect(onChange).toHaveBeenCalledWith("income");
  });

  it("shows remaining, spent, and income", () => {
    const stats: StatsResponse = {
      year: 1405,
      month: 10,
      income: 100000,
      expense: 40000,
      monthly: [],
      categories: {},
      incomeCategories: {},
      years: [1405],
      currentYear: 1405,
    };
    render(<StatsSummary stats={stats} locale="fa" dict={dict} />);
    expect(screen.getByText(dict.remaining)).toBeInTheDocument();
    expect(screen.getByText(/۶۰٬۰۰۰/)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(dict.spent))).toBeInTheDocument();
  });
});
