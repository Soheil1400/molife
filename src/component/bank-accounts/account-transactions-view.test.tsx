import { cleanup, render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountTransactionsView } from "./account-transactions-view";
import { t } from "@/utils/i18n";
import { parseReportRange, reportContains, reportTxDate } from "@/utils/report-range";
import type { HomeTx } from "@/model/query";

const dict = t("fa");
const txs: HomeTx[] = [
  { id: "1", type: "expense", name: "خرید قدیمی", amount: 100, category: "daily", accountId: "a", jalaliYear: 1401, jalaliMonth: 1, jalaliDay: 3, provider: null, installmentIndex: null, installmentCount: null, loanPlanId: null },
  { id: "2", type: "expense", name: "خرید این ماه", amount: 200, category: "daily", accountId: "a", jalaliYear: 1405, jalaliMonth: 10, jalaliDay: 2, provider: null, installmentIndex: null, installmentCount: null, loanPlanId: null },
];
const mocks = vi.hoisted(() => ({ api: vi.fn() }));
vi.mock("@/utils/client", () => ({ api: mocks.api }));
vi.mock("@/component/providers", () => ({ useApp: () => ({ locale: "fa", dict: t("fa") }) }));
vi.mock("@/component/back-button", () => ({ BackButton: () => null }));
vi.mock("@/component/transaction/tx-row", () => ({ TxRow: ({tx}: {tx:HomeTx}) => <p>{tx.name}</p> }));
vi.mock("@/utils/use-jalali-today", () => {
  const today = { year: 1405, month: 10, day: 10 };
  return { useJalaliToday: () => today };
});
afterEach(() => { cleanup(); mocks.api.mockReset(); });

function mount() {
  mocks.api.mockImplementation(async (path: string) => {
    const url = new URL(path, "https://example.test");
    if (url.pathname === "/api/bank-accounts") return { accounts: [{ id: "a", name: "ملت" }] };
    const period = url.searchParams.get("range");
    const range = parseReportRange(period, url.searchParams.get("from"), url.searchParams.get("to"));
    return { transactions: period === "all" ? txs : range ? txs.filter(tx => reportContains(range, reportTxDate(tx))) : [],
      hasMore: false, years: [1405, 1401] };
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><AccountTransactionsView accountId="a"/></QueryClientProvider>);
}

describe("bank account history uses the shared report picker", () => {
  it("chooses a historic year, then a historic month, and navigates to the next period", async () => {
    const user = userEvent.setup();
    mount();
    expect(await screen.findByText("خرید قدیمی")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: dict.filterTransactions }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: dict.filterYearly }));
    await user.click(within(screen.getByRole("dialog", { name: "انتخاب سال" })).getByRole("button", { name: "۱۴۰۱" }));
    expect(await screen.findByText("خرید قدیمی")).toBeInTheDocument();
    expect(screen.queryByText("خرید این ماه")).not.toBeInTheDocument();
    expect(mocks.api.mock.calls.some(([path]) => path.includes("range=year") && path.includes("from=1401%2F01%2F01"))).toBe(true);
    await user.click(screen.getByRole("button", { name: /سالانه.*۱۴۰۱/ }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: dict.filterMonthly }));
    await user.click(within(screen.getByRole("dialog", { name: "انتخاب ماه" })).getByRole("button", { name: "فروردین" }));
    expect(await screen.findByText("خرید قدیمی")).toBeInTheDocument();
    expect(mocks.api.mock.calls.some(([path]) => path.includes("range=month") && path.includes("to=1401%2F01%2F31"))).toBe(true);
    await user.click(screen.getByRole("button", { name: dict.nextPeriod }));
    expect(await screen.findByText(dict.emptyAccountHistory)).toBeInTheDocument();
    expect(mocks.api.mock.calls.some(([path]) => path.includes("from=1401%2F02%2F01"))).toBe(true);
  });

  it("selects a custom range with the single shared calendar and retains all transactions mode", async () => {
    const user = userEvent.setup();
    mount();
    await screen.findByText("خرید این ماه");
    await user.click(screen.getByRole("button", { name: dict.filterTransactions }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "بازه دلخواه" }));
    const dialog = screen.getByRole("dialog", { name: "بازه دلخواه" });
    await user.click(within(dialog).getByRole("button", { name: "۱۴۰۵/۱۰/۰۱" }));
    await user.click(within(dialog).getByRole("button", { name: "۱۴۰۵/۱۰/۰۳" }));
    await user.click(within(dialog).getByRole("button", { name: "اعمال بازه" }));
    expect(await screen.findByText("خرید این ماه")).toBeInTheDocument();
    expect(screen.queryByText("خرید قدیمی")).not.toBeInTheDocument();
    expect(mocks.api.mock.calls.some(([path])=>path.includes("range=custom")&&path.includes("from=1405%2F10%2F01")&&path.includes("to=1405%2F10%2F03"))).toBe(true);
    await user.click(screen.getByRole("button", { name: dict.filterTransactions }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: dict.allTransactions }));
    await waitFor(() => expect(screen.getByText("خرید قدیمی")).toBeInTheDocument());
    expect(screen.getByText("خرید این ماه")).toBeInTheDocument();
  });
});
