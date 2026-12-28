import { cleanup, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LoanHub } from "./loan-hub";
import { t } from "@/utils/i18n";
import { queryKeys } from "@/utils/queries";
import type { LoanTx } from "@/model/query";

const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }));
vi.mock("@/utils/client", () => ({ api: apiMock }));
vi.mock("@/component/providers", () => ({ useApp: () => ({ dict: t("fa"), locale: "fa" }) }));
afterEach(() => { cleanup(); apiMock.mockReset(); });

const row = (id: string, loanPlanId: string, paid = false): LoanTx => ({
  id, loanPlanId, name: "وام", provider: "melli", amount: 100,
  jalaliYear: 1405, jalaliMonth: 10, jalaliDay: 1,
  installmentIndex: 1, installmentCount: 2, loanPaidAt: paid ? "2026-12-28" : null,
});
function setup(transactions: LoanTx[]) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(queryKeys.loans, { transactions, plans: [] });
  render(<QueryClientProvider client={client}><LoanHub /></QueryClientProvider>);
}

describe("loan landing", () => {
  it("counts unique loans with unpaid installments and places them before the guide", () => {
    setup([row("1","a"),row("2","a"),row("3","b"),row("4","c",true)]);
    const links = within(screen.getByRole("navigation", { name: "وام‌ها" })).getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(links[0]).toHaveTextContent("وام‌های فعال");
    expect(links[0]).toHaveTextContent("۲ وام فعال");
    expect(links[0]).toHaveClass("text-ink");
    expect(links[0]).toHaveAttribute("href", "/loans/active");
    expect(links[1]).toHaveTextContent("راهنمای وام بانکی");
    expect(links[1]).toHaveAttribute("href", "/loans/guide");
    expect(links[2]).toHaveTextContent("راهنمای وام وثیقه‌ای");
    expect(links[2]).toHaveAttribute("href", "/loans/collateral");
  });
  it("shows both guides for new users and keeps add-loan available", () => {
    setup([]);
    const nav = screen.getByRole("navigation", { name: "وام‌ها" });
    expect(within(nav).getAllByRole("link")).toHaveLength(2);
    expect(within(nav).getByRole("link", { name: "راهنمای وام بانکی" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "افزودن وام" })).toHaveAttribute("href", "/loans/active?add=1");
  });
  it("keeps history accessible after all loans are paid", () => {
    setup([row("1","a",true)]);
    const active = screen.getByRole("link", { name: /وام‌های فعال/ });
    expect(active).toHaveTextContent("۰ وام فعال");
    expect(active).toHaveAttribute("href", "/loans/active");
  });
});
