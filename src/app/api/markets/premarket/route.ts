import { requireUser } from "@/server/require-user";
import { getPremarket } from "@/server/markets";
export async function GET(request: Request) {
  if (!(await requireUser())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const quote = await getPremarket(id).catch(() => null);
  return Response.json({ quote }, { headers: { "Cache-Control": "no-store" } });
}
