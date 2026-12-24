import { getEconomicCalendar } from "@/server/economic-calendar";
import { requireUser } from "@/server/require-user";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const fresh = new URL(request.url).searchParams.get("fresh") === "1";
    return Response.json(await getEconomicCalendar(new Date(), fresh), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "economic_calendar_unavailable" }, { status: 503 });
  }
}
