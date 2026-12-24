import { getGoldFundMetrics } from "@/server/gold-fund-metrics";
import { getMarketCatalogMap } from "@/server/market-catalog";
import { requireUser } from "@/server/require-user";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id") ?? "";
  const fund = (await getMarketCatalogMap())[id];
  if (fund?.category !== "goldFunds") return Response.json({ error: "notFound" }, { status: 404 });

  try {
    const metrics = await getGoldFundMetrics(fund.fa.replace(/^صندوق\s+/, ""));
    return Response.json(metrics, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Gold fund valuation request failed", error);
    return Response.json({ error: "gold_fund_metrics_unavailable" }, { status: 503 });
  }
}
