import { requireUser } from "@/server/require-user";
import { getMarketQuotes } from "@/server/markets";
import { getMarketCatalogMap } from "@/server/market-catalog";

const MAX_QUOTE_IDS = 80;

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const catalog = await getMarketCatalogMap();
  const body = await request.json().catch(() => null);
  const rawIds = Array.isArray(body?.ids) ? body.ids : [];
  const ids = [...new Set(
    rawIds
      .map((item: unknown) => String(item ?? "").trim())
      .filter((id: string) => Boolean(catalog[id])),
  )].slice(0, MAX_QUOTE_IDS);
  const quotes = ids.length > 0
    ? await getMarketQuotes(ids, { fresh: body?.fresh === true })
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
