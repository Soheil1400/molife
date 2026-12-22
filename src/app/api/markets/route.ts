import { requireUser } from "@/server/require-user";
import { getMarketQuotes } from "@/server/markets";
import { getMarketCatalogMap } from "@/server/market-catalog";
import { DEFAULT_MARKET_IDS } from "@/utils/market-catalog";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const catalog = await getMarketCatalogMap();
  const url = new URL(request.url);
  const idsParam = url.searchParams.get("ids");
  const ids =
    idsParam == null
      ? [...DEFAULT_MARKET_IDS]
      : idsParam
          .split(",")
          .map((item) => item.trim())
          .filter((id) => Boolean(catalog[id]));
  const quotes =
    ids.length > 0
      ? await getMarketQuotes(ids, { fresh: url.searchParams.get("fresh") === "1" })
      : [];
  return Response.json(
    {
      quotes,
      updatedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
