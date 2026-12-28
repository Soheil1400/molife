import { requireUser } from "@/server/require-user";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return Response.json({ user, offlineProtocol: 1 }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
