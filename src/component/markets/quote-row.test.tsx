import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MarketQuoteCard } from "@/component/markets/quote-row";
import { t } from "@/utils/i18n";
import type { MarketQuote } from "@/model/market";

afterEach(() => { cleanup(); vi.useRealTimers(); });
const dict = t("fa");
const quote: MarketQuote = { id: "gf_ayar", stale: true, price: 0, unit: "toman", logo: "/brands/gold.svg", low: null, high: null, changePercent: null, updatedAt: "" };
const props = { locale: "fa" as const, label: "عیار", staleLabel: dict.stale, lowLabel: dict.lowPrice, highLabel: dict.highPrice, onOpen: vi.fn() };

describe("market quote status", () => {
  it("shows a trophy with the suggested badge and an offline icon with connecting status", () => {
    render(<MarketQuoteCard {...props} quote={quote} recommended />);
    expect(screen.getByText("پیشنهادی").querySelector("svg")).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("در حال اتصال");
    expect(screen.getByRole("status").querySelector("svg")).not.toBeNull();
    expect(screen.getByText("—")).toBeInTheDocument();
  });
  it("places the closed badge next to the symbol even when price is unavailable and updates after reopening", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-27T22:59:50Z"));
    render(<MarketQuoteCard {...props} label="طلا" marketId="gold" marketCategory="commodities" />);
    const label = screen.getByText("طلا");
    expect(label.parentElement).toContainElement(screen.getByText("بسته"));
    act(() => { vi.advanceTimersByTime(15_000); });
    expect(screen.queryByText("بسته")).not.toBeInTheDocument();
  });
  it("shows connecting when the quote is missing", () => {
    render(<MarketQuoteCard {...props} />);
    expect(screen.getByRole("status")).toHaveTextContent("در حال اتصال");
  });
  it("keeps the symbol name and skeletons the price fields while loading", () => {
    render(<MarketQuoteCard {...props} loading logo="/brands/gold.svg" />);
    expect(screen.getByText("عیار")).toBeInTheDocument();
    expect(screen.queryByText("در حال اتصال")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    for (const label of [dict.lowPrice, dict.highPrice]) {
      const row = screen.getByText(label + ":").parentElement;
      expect(row).toHaveClass("flex", "flex-nowrap", "items-center", "text-xs");
      const placeholder = row?.querySelector(".skeleton");
      expect(placeholder).toHaveClass("flex-1", "min-w-0");
      expect(placeholder).not.toHaveClass("mt-1");
    }
  });
});
