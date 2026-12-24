import { describe, expect, it } from "vitest";
import { preferredIranTradingQuote, shakhesbanTradingDetails, tsetmcTradingDetails } from "@/utils/iran-trading";
import type { MarketQuote } from "@/model/market";

describe("Iran trading statistics", () => {
  it("uses separate TSETMC closing and last prices, converts rial turnover and preserves share volume", () => {
    expect(tsetmcTradingDetails({ pdv: 1031, pcl: 1002, qtj: 1000000, qtc: 1020000000, pe: "6.31" })).toEqual({
      lastPrice: 103.1, closingPrice: 100.2, volume: 1000000, value: 102000000, pe: 6.31,
    });
    expect(tsetmcTradingDetails({ pDrCotVal: 1040, pClosing: 1010, qTotTran5J: 500, qTotCap: 500000, eps: 202 })).toEqual({
      lastPrice: 104, closingPrice: 101, volume: 500, value: 50000, pe: 5,
    });
  });
  it("supports Shakhesban fields, localized numbers and negative reported ratios", () => {
    expect(shakhesbanTradingDetails({ last_price: "۱٬۰۵۰", final_price: 1000, trade_volume: "۲٬۰۰۰", trade_value: "2,100,000", pe_ratio: "-2.50" })).toEqual({
      lastPrice: 105, closingPrice: 100, volume: 2000, value: 210000, pe: -2.5,
    });
  });
  it("does not mistake missing fields, sector PE, yesterday's price or invalid ratios for actual values", () => {
    expect(tsetmcTradingDetails({ py: 5000, qtj: "", qtc: null, pe: 0, eps: 0, sectorPE: 7 })).toEqual({
      lastPrice: null, closingPrice: null, volume: null, value: null, pe: null,
    });
    expect(shakhesbanTradingDetails({ final_price: 1000, last_price: null, trade_volume: 0, trade_value: "0", pe: "-" })).toEqual({
      lastPrice: null, closingPrice: 100, volume: 0, value: 0, pe: null,
    });
    expect(tsetmcTradingDetails({ qTotTran5J: 0, qtj: 100, qTotCap: 0, qtc: 10000 }).volume).toBe(100);
  });
  it("prefers the more complete fresh exchange or board snapshot without mixing fields", () => {
    const quote: MarketQuote = { id: "ir_test", unit: "toman", logo: "", price: 100, updatedAt: "", low: null, high: null, changePercent: null, stale: false };
    const board = { ...quote, iranTrading: shakhesbanTradingDetails({ final_price: 1000, last_price: 1000 }) };
    const exchange = { ...quote, iranTrading: tsetmcTradingDetails({ pcl: 1000, pdv: 1000, qtj: 10, qtc: 10000, pe: 5 }) };
    expect(preferredIranTradingQuote(board, exchange)).toBe(exchange);
    expect(preferredIranTradingQuote(board, { ...exchange, stale: true })).toBe(board);
    expect(preferredIranTradingQuote(exchange, board)).toBe(exchange);
  });
});
