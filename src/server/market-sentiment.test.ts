import { describe, expect, it } from "vitest";
import { parseMarketSentiment } from "@/server/market-sentiment";

function feed(score: number, dateModified = "2026-02-20T12:15:00Z") {
  return `<script type="application/ld+json">${JSON.stringify([
    {
      "@type": "DataFeed",
      dataFeedElement: [
        { dateModified, item: { name: "Stock Market Fear and Greed Index", value: 81 } },
        { dateModified, item: { name: "Crypto Fear and Greed Index", value: score } },
      ],
    },
  ])}</script>`;
}

describe("Crypto market sentiment feed", () => {
  it("uses the crypto score and the provider's observation time", () => {
    expect(parseMarketSentiment(feed(0))).toEqual({
      score: 0,
      observedAt: "2026-02-20T12:15:00.000Z",
    });
  });

  it("returns no reading when the provider data is missing or invalid", () => {
    expect(parseMarketSentiment("<html></html>")).toBeNull();
    expect(parseMarketSentiment(feed(105))).toBeNull();
    expect(parseMarketSentiment(feed(48, "not-a-date"))).toBeNull();
  });
});
