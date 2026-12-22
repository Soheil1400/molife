import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { HomeSummary } from "@/component/home/home-summary";
import { t } from "@/utils/i18n";

afterEach(() => {
  cleanup();
});

describe("HomeSummary", () => {
  it("shows assets, income, and expense", () => {
    const dict = t("fa");
    render(
      <HomeSummary
        totalAssets={1993561544}
        income={0}
        expense={0}
        locale="fa"
        dict={dict}
      />,
    );

    expect(screen.getByText(dict.assets)).toBeInTheDocument();
    expect(screen.getByText(dict.monthIncome)).toBeInTheDocument();
    expect(screen.getByText(dict.monthExpense)).toBeInTheDocument();
    expect(screen.getByText(/۱٬۹۹۳٬۵۶۱٬۵۴۴/)).toBeInTheDocument();
    expect(screen.getByText(dict.setFinancialGoal)).toBeInTheDocument();
  });

  it("shows how much of the financial goal is filled", () => {
    const dict = t("fa");
    render(
      <HomeSummary
        totalAssets={250}
        income={0}
        expense={0}
        locale="fa"
        dict={dict}
        goalAmount={1000}
      />,
    );

    expect(screen.getByText("۲۵٪")).toBeInTheDocument();
    expect(screen.getByText("🙂")).toBeInTheDocument();
    expect(screen.getByText(dict.goalMoodUnderHalf)).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "25");
  });
});
