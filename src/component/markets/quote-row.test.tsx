import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MarketQuoteCard } from "@/component/markets/quote-row";
import { t } from "@/utils/i18n";
import type { MarketQuote } from "@/model/market";

afterEach(cleanup);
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
  it("shows connecting when the quote is missing", () => {
    render(<MarketQuoteCard {...props} />);
    expect(screen.getByRole("status")).toHaveTextContent("در حال اتصال");
  });
});
