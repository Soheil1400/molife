import { describe, expect, it } from "vitest";
import { iranEquitiesCacheTtlMs, quoteTtlMs } from "@/utils/quote-ttl";

const at = (date: string) => Date.parse(date);

describe("quote cache TTL", () => {
  it("keeps crypto and gold on a short open-market TTL", () => {
    expect(quoteTtlMs("btc", "crypto", at("2026-12-22T15:00:00Z"))).toBe(45_000);
    expect(quoteTtlMs("gold", "commodities", at("2026-12-22T23:01:00Z"))).toBe(45_000);
  });

  it("uses a longer TTL for open stock sessions", () => {
    expect(quoteTtlMs("aapl", "stocks", at("2026-12-22T15:00:00Z"))).toBe(90_000);
    expect(quoteTtlMs("gf_ayar", "goldFunds", at("2026-12-22T10:00:00Z"))).toBe(90_000);
  });

  it("holds the last quote until the next session when the market is closed", () => {
    const now = at("2026-12-22T22:00:00Z");
    const ttl = quoteTtlMs("aapl", "stocks", now);
    expect(ttl).toBeGreaterThan(90_000);
    expect(now + ttl).toBe(at("2026-12-23T14:30:00Z"));
  });

  it("refreshes fixed-income funds only twice a day", () => {
    expect(quoteTtlMs("fi_pasargad", "iranFixedIncome", at("2026-12-22T08:00:00Z"))).toBe(12 * 60 * 60_000);
  });

  it("keeps Iran equities cached through the closed session", () => {
    const closed = at("2026-12-22T10:00:00Z");
    expect(iranEquitiesCacheTtlMs(closed)).toBeGreaterThan(90_000);
  });
});
