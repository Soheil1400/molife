import { describe, expect, it, vi } from "vitest";
import type { MarketCatalogItem } from "@/model/market";
import { buildIranEquities, parseIranIndex } from "@/server/iran-equities";

vi.mock("@/server/market-catalog", () => ({ getMarketCatalogMap: vi.fn() }));

function stock(id: string, ticker: string): MarketCatalogItem {
  return {
    id,
    fa: ticker,
    en: ticker,
    category: "iranStocks",
    unit: "toman",
    logo: "",
    descriptionFa: "",
    descriptionEn: "",
  };
}

describe("Iranian equity markets", () => {
  it("ranks industries by all their stocks' market cap and keeps duplicates out", () => {
    const catalog = [
      stock("bank", "یک‌بانک"),
      stock("cement", "سیمان"),
      stock("cement2", "سیمان دیگر"),
      stock("delisted", "بدون قیمت"),
    ];
    const bank = { symbol: "يك بانک", sector_name: "سایر واسطه های پولی", market_cap: 900, final_price: 10 };
    const board = [
      { quote: bank },
      { quote: bank },
      { quote: { symbol: "سیمان", sector_name: "سیمان و گچ", final_price: 40, share_count: 10, last_price: 50, trade_volume: 100, trade_value: 5000, pe: 4 } },
      { quote: { symbol: "سیمان دیگر", sector_name: "محصولات سیمانی بتنی و گچ", market_cap: 300 } },
      { quote: { symbol: "نماد خارج از کاتالوگ", sector_name: "سیمان و گچ", market_cap: 500 } },
    ];

    const { groups, quotes } = buildIranEquities(catalog, board, "2026-01-01T00:00:00Z");
    expect(groups.map(({ id, marketCap, ids }) => ({ id, marketCap, ids }))).toEqual([
      { id: "cement", marketCap: 120, ids: ["cement", "cement2"] },
      { id: "banks", marketCap: 90, ids: ["bank"] },
      { id: "other", marketCap: 0, ids: ["delisted"] },
    ]);
    expect(quotes).toContainEqual(expect.objectContaining({ id: "cement", price: 5, unit: "toman", iranTrading: { lastPrice: 5, closingPrice: 4, volume: 100, value: 500, pe: 4 } }));
  });

  it("reads the Tehran index and its own trading date", () => {
    const html = `<table>
      <tr><td><a>شاخص کل بورس</a></td><td>شاخص</td><td>بورس</td><td dir="ltr">1,234,567.8</td>
      <td><span>-150</span></td><td><span>-0.15</span></td><td>1405/10/03</td></tr>
      <tr><td><a>شاخص کل فرابورس</a></td><td>شاخص</td><td>فرابورس</td><td>23,000</td></tr>
    </table>`;
    expect(parseIranIndex(html)).toEqual({ value: 1234567.8, changePercent: -0.15, date: "1405/10/03" });
    expect(parseIranIndex("<table></table>")).toBeNull();
  });
});
