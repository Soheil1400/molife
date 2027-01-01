import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstallmentMonthCard } from "@/component/installments/installment-month-card";
import { formatPlainNumber } from "@/utils/format";
import { t } from "@/utils/i18n";
import type { InstallmentMonthGroup } from "@/model/installment";

const dict = t("fa");
afterEach(cleanup);

const group: InstallmentMonthGroup = {
  key: "1405-9",
  year: 1405,
  month: 9,
  total: 1250000,
  providers: [
    {
      provider: "snapp",
      total: 1250000,
      items: [
        {
          id: "1",
          name: "تست",
          amount: 1250000,
          jalaliYear: 1405,
          jalaliMonth: 9,
          jalaliDay: 30,
          provider: "snapp",
          planType: "four_store",
          installmentIndex: 1,
          installmentCount: 4,
        },
      ],
    },
  ],
};

describe("InstallmentMonthCard", () => {
  it("shows the month and expands a provider", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const { rerender } = render(
      <InstallmentMonthCard
        group={group}
        locale="fa"
        dict={dict}
        openKeys={[]}
        onToggle={onToggle}
      />,
    );

    expect(screen.getByRole("heading", { name: /آذر/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /اسنپ‌پی/ }));
    expect(onToggle).toHaveBeenCalledWith("1405-9-snapp");

    rerender(
      <InstallmentMonthCard
        group={group}
        locale="fa"
        dict={dict}
        openKeys={["1405-9-snapp"]}
        onToggle={onToggle}
      />,
    );
    expect(screen.getByText("تست")).toBeInTheDocument();
    expect(screen.getByText(dict.loanUnpaid)).toBeInTheDocument();
  });

  it("asks to pay an unpaid installment", async () => {
    const user = userEvent.setup();
    const onPay = vi.fn();
    render(
      <InstallmentMonthCard
        group={group}
        locale="fa"
        dict={dict}
        today={{ year: 1405, month: 9, day: 30 }}
        openKeys={["1405-9-snapp"]}
        onToggle={vi.fn()}
        onPay={onPay}
      />,
    );
    await user.click(screen.getByRole("button", { name: dict.loanMarkPaid }));
    expect(onPay).toHaveBeenCalledWith("1");
  });

  it("shows remaining days before the due date", () => {
    render(
      <InstallmentMonthCard
        group={group}
        locale="fa"
        dict={dict}
        today={{ year: 1405, month: 9, day: 20 }}
        openKeys={["1405-9-snapp"]}
        onToggle={vi.fn()}
      />,
    );
    expect(screen.getByText(`${formatPlainNumber(10, "fa")} ${dict.loanDaysLeft}`)).toBeInTheDocument();
    expect(screen.getByText(`${formatPlainNumber(30, "fa")} آذر`)).toBeInTheDocument();
  });

  it("shows single-installment badge label instead of installment 1", () => {
    const singleGroup: InstallmentMonthGroup = {
      ...group,
      providers: [
        {
          ...group.providers[0],
          items: [
            {
              ...group.providers[0].items[0],
              planType: "single",
              installmentIndex: 1,
              installmentCount: 1,
            },
          ],
        },
      ],
    };
    render(
      <InstallmentMonthCard
        group={singleGroup}
        locale="fa"
        dict={dict}
        openKeys={["1405-9-snapp"]}
        onToggle={vi.fn()}
      />,
    );
    expect(screen.getByText(dict.planSingle)).toBeInTheDocument();
    expect(screen.queryByText(`${dict.installmentOf} ${formatPlainNumber(1, "fa")}`)).not.toBeInTheDocument();
  });
});
