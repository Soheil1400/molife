import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { IranTradingDetails } from "./iran-trading-details";
import type { MarketQuote } from "@/model/market";

afterEach(cleanup);
const quote: MarketQuote = {
  id: "ir_test", price: 105, unit: "toman", logo: "", low: null, high: null, changePercent: null, stale: false, updatedAt: "",
  iranTrading: { lastPrice: 105, closingPrice: 100, volume: 2000, value: 210000, pe: 5.5 },
};
describe("Iran detail drawer trading statistics", () => {
  it("shows all four trading fields and PE for equities", () => {
    render(<IranTradingDetails quote={quote} locale="fa" category="iranStocks" />);
    const section = within(screen.getByRole("region", { name: "اطلاعات معاملات" }));
    expect(section.getByText("آخرین قیمت").nextElementSibling).toHaveTextContent("۱۰۵ تومان");
    expect(section.getByText("قیمت پایانی").nextElementSibling).toHaveTextContent("۱۰۰ تومان");
    expect(section.getByText("حجم معاملات").nextElementSibling).toHaveTextContent("۲٬۰۰۰ سهم");
    expect(section.getByText("ارزش معاملات").nextElementSibling).toHaveTextContent("۲۱۰٬۰۰۰ تومان");
    expect(section.getByText("P/E").nextElementSibling).toHaveTextContent("۵٫۵۰");
  });
  it("shows units instead of shares for funds and hides PE", () => {
    const { rerender } = render(<IranTradingDetails quote={quote} locale="fa" category="goldFunds" />);
    expect(screen.getByText("۲٬۰۰۰ واحد")).toBeInTheDocument();
    expect(screen.queryByText("P/E")).not.toBeInTheDocument();
    rerender(<IranTradingDetails quote={quote} locale="fa" category="iranLeveraged" />);
    expect(screen.getByText("۲٬۰۰۰ واحد")).toBeInTheDocument();
    expect(screen.queryByText("P/E")).not.toBeInTheDocument();
    rerender(<IranTradingDetails quote={quote} locale="fa" category="iranSilver" />);
    expect(screen.getByText("۲٬۰۰۰ واحد")).toBeInTheDocument();
    rerender(<IranTradingDetails quote={{ ...quote, iranTrading: { ...quote.iranTrading!, lastPrice: 105.25, closingPrice: 100.5 } }} locale="fa" category="iranFixedIncome" />);
    expect(screen.getByText("۱۰۵٫۲۵ تومان")).toBeInTheDocument();
    expect(screen.getByText("۱۰۰٫۵۰ تومان")).toBeInTheDocument();
  });
  it("uses dashes instead of invented numbers and hides unavailable PE", () => {
    render(<IranTradingDetails quote={{ ...quote, iranTrading: undefined }} locale="fa" category="iranStocks" />);
    expect(screen.getAllByText("—")).toHaveLength(4);
    expect(screen.queryByText("P/E")).not.toBeInTheDocument();
  });
  it("does not show Iran exchange fields in other markets", () => {
    render(<IranTradingDetails quote={quote} locale="fa" category="stocks" />);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });
});
