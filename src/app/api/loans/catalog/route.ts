import { requireUser } from "@/server/require-user";
import { getLoanCatalog } from "@/server/loan-catalog";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const catalog = await getLoanCatalog();
  return Response.json(catalog, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
