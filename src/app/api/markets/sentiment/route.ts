import { getMarketSentiment } from "@/server/market-sentiment";
import { requireUser } from "@/server/require-user";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    return Response.json(await getMarketSentiment(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "market_sentiment_unavailable" }, { status: 503 });
  }
}
