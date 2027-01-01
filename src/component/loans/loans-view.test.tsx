import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LoansView } from "./loans-view";
import { t } from "@/utils/i18n";
import { queryKeys } from "@/utils/queries";
import type { LoanTx } from "@/model/query";

const dict = t("fa");
const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }));
vi.mock("@/utils/client", () => ({ api: apiMock }));
vi.mock("@/component/providers", () => ({ useApp: () => ({ dict: t("fa"), locale: "fa", hideBalances: false }) }));
vi.mock("@/utils/use-jalali-today", () => {
  const today = { year: 1405, month: 10, day: 5 };
  return { useJalaliToday: () => today };
});
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

describe("loan payment flow", () => {
  it.each([
    ["/loans/active?add=1", dict.pickBank],
    ["/loans/active?bank=melli&rate=4", "بانک ملی"],
  ])("opens the add drawer from %s", async (path, expected) => {
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    window.history.replaceState(null, "", path);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    apiMock.mockImplementation(async (url: string) => {
      if (url === "/api/loans/catalog") return { banks: [{ id: "melli", fa: "بانک ملی", en: "Bank Melli", logo: "" }], offers: [] };
      if (url === "/api/loans") return { plans: [], transactions: [] };
      if (url === "/api/bank-accounts") return { accounts: [] };
      throw new Error("Unexpected request: " + url);
    });
    try {
      render(<QueryClientProvider client={client}><LoansView /></QueryClientProvider>);
      expect(await screen.findByText(expected, { selector: "p" })).toBeInTheDocument();
      expect(window.location.search).toBe("");
    } finally {
      cleanup();
      client.clear();
      window.history.replaceState(null, "", "/");
    }
  });
  it("moves an overdue installment into paid history after confirmation and refreshes expense queries", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const plan = { id: "loan", bank: "melli", principal: 250000, annualRate: 0, months: 1, monthlyPayment: 250000, startYear: 1405, startMonth: 9, startDay: 1 };
    let installment: LoanTx = {
      id: "payment-1", name: "بانک ملی", amount: 250000, provider: "melli",
      jalaliYear: 1405, jalaliMonth: 9, jalaliDay: 1,
      installmentIndex: 1, installmentCount: 1, loanPlanId: "loan", loanPaidAt: null,
    };
    apiMock.mockImplementation(async (url: string, init?: RequestInit) => {
      if (url === "/api/loans/catalog") return { banks: [{ id: "melli", fa: "بانک ملی", en: "Bank Melli", logo: "" }], offers: [] };
      if (url === "/api/loans") return { plans: [plan], transactions: [installment] };
      if (url === "/api/bank-accounts") {
        return { accounts: [{ id: "acc-1", bankSlug: "melli", name: "حقوق", balance: "1000000", lastFourDigits: null, isDefault: true, sortOrder: 0 }] };
      }
      if (url === "/api/loans/installments/payment-1/pay" && init?.method === "POST") {
        installment = { ...installment, loanPaidAt: "2026-12-25T10:00:00Z", jalaliMonth: 10, jalaliDay: 5 };
        return { transaction: installment };
      }
      throw new Error("Unexpected request: " + url);
    });
    client.setQueryData(queryKeys.transactions(1405, 10), { transactions: [] });
    client.setQueryData(queryKeys.stats(1405, 10), { expense: 0 });
    const user = userEvent.setup();
    render(<QueryClientProvider client={client}><LoansView /></QueryClientProvider>);
    const pay = await screen.findByRole("button", { name: dict.loanMarkPaid });
    expect(screen.getByText(new RegExp(dict.loanOverdueDays))).toBeInTheDocument();
    await user.click(pay);
    expect(await screen.findByText(dict.payFromAccount)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /حقوق/ }));
    await user.click(screen.getByRole("button", { name: /حقوق/, pressed: true }));
    await user.click(screen.getByRole("button", { name: /۱ آذر/ }));
    await user.click(screen.getByRole("button", { name: dict.nextPeriod }));
    await user.click(screen.getByRole("button", { name: "۵" }));
    await user.click(screen.getAllByRole("button", { name: dict.loanMarkPaid }).at(-1)!);
    await screen.findByText(dict.emptyUpcomingLoans);
    await waitFor(() => expect(screen.queryByRole("button", { name: dict.loanMarkPaid })).not.toBeInTheDocument());
    expect(apiMock).toHaveBeenCalledWith("/api/loans/installments/payment-1/pay", {
      method: "POST",
      body: JSON.stringify({ accountId: "acc-1", year: 1405, month: 10, day: 5 }),
    });
    await waitFor(() => {
      expect(client.getQueryState(queryKeys.transactions(1405, 10))?.isInvalidated).toBe(true);
      expect(client.getQueryState(queryKeys.stats(1405, 10))?.isInvalidated).toBe(true);
    });
    await user.click(screen.getByRole("button", { name: dict.history }));
    expect(await screen.findByText(dict.loanPaid)).toBeInTheDocument();
    expect(screen.getByText(/۵\s*دی/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: dict.loanMarkPaid })).not.toBeInTheDocument();
    client.clear();
  });
});
