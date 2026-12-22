import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it } from "vitest";
import { LoanMonthCard } from "@/component/loans/loan-month-card";
import { t } from "@/utils/i18n";
import { queryKeys } from "@/utils/queries";
import type { LoanMonthGroup } from "@/model/loan";

const dict = t("fa");

afterEach(() => {
  cleanup();
});

const group: LoanMonthGroup = {
  key: "1405-10",
  year: 1405,
  month: 10,
  total: 2500000,
  banks: [
    {
      bank: "melli",
      total: 2500000,
      items: [
        {
          id: "1",
          name: "بانک ملی",
          amount: 2500000,
          jalaliYear: 1405,
          jalaliMonth: 10,
          jalaliDay: 5,
          provider: "melli",
          installmentIndex: 1,
          installmentCount: 12,
          loanPlanId: "loan-1",
        },
      ],
    },
  ],
};

describe("LoanMonthCard", () => {
  it("shows the installment badges on the bank row", () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(queryKeys.loanCatalog, {
      banks: [{ id: "melli", fa: "بانک ملی", en: "Bank Melli", logo: "/brands/banks/melli.png" }],
      offers: [],
    });
    render(
      <QueryClientProvider client={client}>
        <LoanMonthCard group={group} locale="fa" dict={dict} />
      </QueryClientProvider>,
    );

    expect(screen.getByRole("heading", { name: /دی/ })).toBeInTheDocument();
    expect(screen.getByText("بانک ملی")).toBeInTheDocument();
    expect(screen.getByText(/قسط/)).toBeInTheDocument();
    expect(screen.getByText(/۵\s*دی/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /بانک ملی/ })).not.toBeInTheDocument();
    expect(screen.queryByText("حذف")).not.toBeInTheDocument();
  });
});
