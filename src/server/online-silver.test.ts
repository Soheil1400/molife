import { describe, expect, it } from "vitest";
import { applySilverDayStats, parseSilverQuotes } from "@/server/online-silver";
import { ONLINE_SILVER_CATALOG, onlineSilverPlatform } from "@/utils/online-silver-platforms";
import { onlineGoldPlatform, platformFields } from "@/utils/online-gold-platforms";
import { MARKET_CATALOG } from "@/server/market-seed-catalog";
import { goldSectionLabels, MARKET_PAGES } from "@/utils/market-pages";

const now = "2026-12-28T15:00:00+03:30";
const row = {
  metal: "silver", platform: { slug: "wallgold" }, is_active: true,
  has_live_source: true, is_fresh: true, is_stale: false, trade_active: true,
  latest_buy_price: "400000.00", latest_sell_price: "395000",
  buy_cost_per_gram: "404000", sell_net_per_gram: "391050",
  last_success_at: now, terms: { purity_label: "999" },
};

describe("online silver", () => {
  it("uses the source's toman per gram without scaling or conflating gold", () => {
    const data = parseSilverQuotes([row, { ...row, metal: "gold" }, { ...row, platform: { slug: "unknown" } }]);
    expect(Object.keys(data)).toEqual(["os_wallgold"]);
    expect(data.os_wallgold).toMatchObject({
      price: 400000, stale: false, changePercent: null,
      silverPlatform: { buyPrice: 400000, sellPrice: 395000, buyCost: 404000, sellNet: 391050, purity: "999" },
    });
  });
  it("preserves stale prices and distinguishes no source, inactive trade and board prices", () => {
    const data = parseSilverQuotes([
      { ...row, is_fresh: false, is_stale: true },
      { ...row, platform: { slug: "talasea" }, has_live_source: false },
      { ...row, platform: { slug: "zarpin" }, trade_active: false },
      { ...row, platform: { slug: "digigold" } },
    ]);
    expect(data.os_wallgold).toMatchObject({ price: 400000, stale: true });
    expect(data.os_noghresea).toMatchObject({ price: 0, stale: true, silverPlatform: { noSource: true, buyPrice: null } });
    expect(data.os_zarpin.silverPlatform.tradeActive).toBe(false);
    expect(data.os_digigold.silverPlatform.boardOnly).toBe(true);
    expect(parseSilverQuotes([{ ...row, latest_buy_price: "bad" }]).os_wallgold.stale).toBe(true);
  });
  it("calculates observed 24h stats only when enough history exists", () => {
    const quotes = parseSilverQuotes([row]);
    applySilverDayStats(quotes, [{ platform_slug: "wallgold", points: [
      { fetched_at: "2026-12-27T15:15:00+03:30", buy_price_per_gram_18k: "380000" },
      { fetched_at: "2026-12-28T14:00:00+03:30", buy_price_per_gram_18k: "410000" },
    ] }]);
    expect(quotes.os_wallgold.high).toBe(410000);
    expect(quotes.os_wallgold.low).toBe(380000);
    expect(quotes.os_wallgold.changePercent).toBeCloseTo(5.263, 2);
    const short = parseSilverQuotes([row]);
    applySilverDayStats(short, [{ platform_slug: "wallgold", points: [{ fetched_at: now, buy_price_per_gram_18k: "400000" }] }]);
    expect(short.os_wallgold.changePercent).toBeNull();
    expect(short.os_wallgold.high).toBeUndefined();
  });
  it("seeds all 11 symbols with separate IDs and full silver-specific service fields", () => {
    expect(ONLINE_SILVER_CATALOG).toHaveLength(11);
    expect(MARKET_CATALOG.filter(item => item.category === "onlineSilver")).toHaveLength(11);
    expect(new Set(MARKET_CATALOG.map(item => item.id)).size).toBe(MARKET_CATALOG.length);
    for (const item of ONLINE_SILVER_CATALOG) {
      expect(item.unit).toBe("toman");
      const platform = onlineSilverPlatform(item.id)!;
      expect(platform.metal).toBe("silver");
      expect(Object.keys(platform.facts).sort()).toEqual(Object.keys(platformFields).sort());
      expect(platform.facts.loan.evidence).toBe("unknown");
      expect(onlineGoldPlatform(item.id)).toBeUndefined();
    }
    expect(MARKET_PAGES.gold.fa).toBe("بازار طلا و نقره");
    expect(goldSectionLabels("fa").silver).toBe("نقره آنلاین");
  });
});
