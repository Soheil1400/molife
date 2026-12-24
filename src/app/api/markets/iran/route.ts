import { getIranEquities, getIranIndex } from "@/server/iran-equities";
import { getMarketCatalogMap } from "@/server/market-catalog";
import { requireUser } from "@/server/require-user";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const indexOnly = new URL(request.url).searchParams.get("view") === "index";
  try {
    const data = indexOnly
      ? await getIranIndex()
      : await getIranEquities(Object.values(await getMarketCatalogMap()));
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "iran_market_unavailable" }, { status: 503 });
  }
}
