import { requireUser } from "@/server/require-user";
import { getMarketCatalog } from "@/server/market-catalog";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const catalog = await getMarketCatalog();
  return Response.json(catalog, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
