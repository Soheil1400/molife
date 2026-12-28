import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { GoldBubbleCard, GoldPremiumValue } from "./gold-bubble-card";
import type { MarketQuote, MarketUnit } from "@/model/market";

afterEach(cleanup);
const quote = (id: string, price: number, unit: MarketUnit = "toman"): MarketQuote => ({
  id, price, unit, stale: false, changePercent: null, high: null, low: null, logo: "", updatedAt: "",
});

describe("GoldPremiumValue", () => {
  it.each([[100, 10, "text-danger"], [-100, -10, "text-income"], [0, 0, "text-ink"]])(
    "keeps the percentage beside the premium amount (%s)",
    (bubble, bubblePercent, tone) => {
      render(<GoldPremiumValue result={{ bubble, bubblePercent, fairPrice: 1000, impliedDollar: 100000 }} locale="en" compact />);
      const amount = screen.getByText(`${bubble} Toman`);
      const badge = screen.getByLabelText(/Premium percentage/);
      expect(badge.parentElement).toBe(amount.parentElement);
      expect(badge.parentElement).toHaveClass("inline-flex", "whitespace-nowrap");
      expect(badge).toHaveClass("rounded-full", tone);
    },
  );
  it("does not display a fabricated percentage when prices are missing", () => {
    render(<GoldPremiumValue result={null} locale="fa" />);
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.queryByLabelText(/درصد حباب/)).not.toBeInTheDocument();
  });
  it("shows a single percentage alongside the overview premium", () => {
    const prices = new Map([
      ["gold18", quote("gold18", 8_250_000)],
      ["gold", quote("gold", 3110.34768, "usd")],
      ["fx_usd", quote("fx_usd", 100_000)],
    ]);
    render(<GoldBubbleCard prices={prices} locale="fa" />);
    const badge = screen.getByLabelText(/درصد حباب/);
    expect(badge.parentElement).toHaveTextContent("۷۵۰٬۰۰۰ تومان");
    expect(screen.getAllByLabelText(/درصد حباب/)).toHaveLength(1);
  });
});
