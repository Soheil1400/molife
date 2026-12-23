import { getMarketCatalogMap } from "@/server/market-catalog";
import { getMarketReturns } from "@/server/market-returns";
import { requireUser } from "@/server/require-user";
import { MARKET_RANKING_BATCH_SIZE, type MarketRankingRow } from "@/utils/market-ranking";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const rawIds = new URL(request.url).searchParams.get("ids")?.split(",") ?? [];
  if (!rawIds.length || rawIds.length > MARKET_RANKING_BATCH_SIZE ||
      rawIds.some((id) => !/^[a-z0-9_-]{1,100}$/i.test(id))) {
    return Response.json({ error: "Invalid market IDs" }, { status: 400 });
  }

  const catalog = await getMarketCatalogMap();
  const ids = [...new Set(rawIds)].filter((id) => Object.hasOwn(catalog, id));
  const rows: MarketRankingRow[] = await Promise.all(ids.map(async (id) => {
    const { month, quarter, half, year } = await getMarketReturns(id);
    return { id, month, quarter, half, year };
  }));

  return Response.json({ rows }, { headers: { "Cache-Control": "no-store" } });
}
