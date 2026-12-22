import { requireUser } from "@/server/require-user";
import { isKnownMarketId } from "@/server/market-catalog";
import { getMarketReturns } from "@/server/market-returns";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id")?.trim() ?? "";
  if (!(await isKnownMarketId(id))) {
    return Response.json({ error: "Unknown market" }, { status: 400 });
  }
  const returns = await getMarketReturns(id);
  return Response.json(returns, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
