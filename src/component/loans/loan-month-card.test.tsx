import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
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

function renderCard(openKeys: string[], onToggle: (key: string) => void) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(queryKeys.loanCatalog, {
    banks: [{ id: "melli", fa: "بانک ملی", en: "Bank Melli", logo: "/brands/banks/melli.png" }],
    offers: [],
  });
  return render(
    <QueryClientProvider client={client}>
      <LoanMonthCard
        group={group}
        locale="fa"
        dict={dict}
        openKeys={openKeys}
        onToggle={onToggle}
        onDelete={() => undefined}
      />
    </QueryClientProvider>,
  );
}

describe("LoanMonthCard", () => {
  it("shows the month total and expands a bank", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const { rerender } = renderCard([], onToggle);

    expect(screen.getByRole("heading", { name: /دی/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /بانک ملی/ }));
    expect(onToggle).toHaveBeenCalledWith("1405-10-melli");

    rerender(
      <QueryClientProvider
        client={(() => {
          const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
          client.setQueryData(queryKeys.loanCatalog, {
            banks: [{ id: "melli", fa: "بانک ملی", en: "Bank Melli", logo: "/brands/banks/melli.png" }],
            offers: [],
          });
          return client;
        })()}
      >
        <LoanMonthCard
          group={group}
          locale="fa"
          dict={dict}
          openKeys={["1405-10-melli"]}
          onToggle={onToggle}
          onDelete={() => undefined}
        />
      </QueryClientProvider>,
    );
    expect(screen.getByText(/قسط/)).toBeInTheDocument();
  });
});
