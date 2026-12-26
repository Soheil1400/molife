import { cleanup, render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StatsView } from "./stats-view";
import { t } from "@/utils/i18n";
const dict = t("fa");
vi.mock("react-chartjs-2", () => ({ Doughnut: () => <div data-testid="doughnut" /> }));
vi.mock("@/component/providers", () => ({ useApp: () => ({ dict: t("fa"), locale: "fa" }) }));
vi.mock("@/component/profile-button", () => ({ ProfileButton: () => null }));
vi.mock("@/component/period-picker", () => ({ PeriodPicker: () => null }));
vi.mock("@/utils/use-jalali-today", () => {
  const today = { year: 1405, month: 10 };
  return { useJalaliToday: () => today };
});
vi.mock("@/utils/queries", () => ({
  statsQuery: () => ({ queryKey: ["stats"], queryFn: async () => ({ year: 1405, month: 10, income: 100000, expense: 40000, categories: { daily: 40000 }, incomeCategories: {}, monthly: [], years: [1405], currentYear: 1405 }) }),
  transactionsQuery: () => ({ queryKey: ["transactions"], queryFn: async () => ({ transactions: [] }) }),
  bankAccountsQuery: () => ({ queryKey: ["bank-accounts"], queryFn: async () => ({ accounts: [] }) }),
}));
vi.mock("@/component/stats/category-tx-drawer", () => ({ CategoryTxDrawer: ({ category }: { category: string }) => <div role="dialog">{category}</div> }));
afterEach(cleanup);
describe("stats chart drawer", () => {
  it("only opens the chart from the balance card; breakdown stays on the page", async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><StatsView /></QueryClientProvider>);
    const open = await screen.findByRole("button", { name: "نمودار آمار" });
    expect(screen.getByText(dict.breakdown)).toBeInTheDocument();
    expect(screen.queryByTestId("doughnut")).not.toBeInTheDocument();
    await user.click(open);
    const drawer = screen.getByRole("dialog", { name: "نمودار آمار" });
    expect(within(drawer).getByTestId("doughnut")).toBeInTheDocument();
    expect(within(drawer).queryByText(dict.breakdown)).not.toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await user.click(open);
    await user.click(within(screen.getByRole("dialog", { name: "نمودار آمار" })).getByRole("button", { name: new RegExp(dict.daily) }));
    expect(screen.queryByTestId("doughnut")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog")).toHaveTextContent("daily");
    client.clear();
  });
});
