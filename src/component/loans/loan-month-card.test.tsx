import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LoanMonthCard } from "@/component/loans/loan-month-card";
import { daysPastDue } from "@/utils/due-date";
import { formatPlainNumber } from "@/utils/format";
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
          loanPaidAt: null,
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

  it("allows explicit payment of overdue installments but not paid history items", () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(queryKeys.loanCatalog, { banks: [{ id: "melli", fa: "بانک ملی", en: "Bank Melli", logo: "" }], offers: [] });
    const onPay = vi.fn();
    const props = { locale: "fa" as const, dict, today: { year: 1405, month: 11, day: 1 }, onPay };
    const view = render(<QueryClientProvider client={client}><LoanMonthCard group={group} {...props} /></QueryClientProvider>);
    const overdueDays = daysPastDue(group.banks[0].items[0], props.today);
    expect(screen.getByText(`${formatPlainNumber(overdueDays, "fa")} ${dict.loanOverdueDays}`)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: dict.loanMarkPaid }));
    expect(onPay).toHaveBeenCalledWith("1");
    view.rerender(<QueryClientProvider client={client}><LoanMonthCard group={group} {...props} payingId="1" /></QueryClientProvider>);
    expect(screen.getByRole("button", { name: dict.loanMarkPaid })).toBeDisabled();
    const paid = { ...group, banks: group.banks.map(bank => ({ ...bank, items: bank.items.map(tx => ({ ...tx, loanPaidAt: "2026-12-25T10:00:00.000Z" })) })) };
    view.rerender(<QueryClientProvider client={client}><LoanMonthCard group={paid} {...props} compact /></QueryClientProvider>);
    expect(screen.queryByRole("button", { name: dict.loanMarkPaid })).not.toBeInTheDocument();
    expect(screen.getByText(dict.loanPaid)).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(dict.loanOverdueDays))).not.toBeInTheDocument();
  });

  it("shows remaining days in a badge before the due date", () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(queryKeys.loanCatalog, { banks: [{ id: "melli", fa: "بانک ملی", en: "Bank Melli", logo: "" }], offers: [] });
    render(
      <QueryClientProvider client={client}>
        <LoanMonthCard group={group} locale="fa" dict={dict} today={{ year: 1405, month: 10, day: 1 }} />
      </QueryClientProvider>,
    );
    expect(screen.getByText(`${formatPlainNumber(4, "fa")} ${dict.loanDaysLeft}`)).toBeInTheDocument();
  });
});
