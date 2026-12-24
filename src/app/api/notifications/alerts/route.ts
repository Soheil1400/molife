import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { isKnownMarketId } from "@/server/market-catalog";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const marketId = new URL(request.url).searchParams.get("id") ?? "";
  const alert = await prisma.priceAlert.findUnique({ where: { userId_marketId: { userId: user.userId, marketId } },
    select: { target: true, direction: true, triggeredAt: true } });
  return Response.json({ alert }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const marketId = String(body?.marketId ?? "");
  const target = Number(body?.target);
  const direction = body?.direction;
  if (!Number.isFinite(target) || target <= 0 || target > 1e15 ||
      (direction !== "above" && direction !== "below") || !(await isKnownMarketId(marketId))) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  if (!(await prisma.pushSubscription.count({ where: { userId: user.userId } }))) {
    return Response.json({ error: "push_not_enabled" }, { status: 409 });
  }
  const alert = await prisma.priceAlert.upsert({ where: { userId_marketId: { userId: user.userId, marketId } },
    create: { userId: user.userId, marketId, target, direction },
    update: { target, direction, triggeredAt: null },
    select: { target: true, direction: true, triggeredAt: true } });
  return Response.json({ alert });
}

export async function DELETE(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const marketId = new URL(request.url).searchParams.get("id") ?? "";
  await prisma.priceAlert.deleteMany({ where: { userId: user.userId, marketId } });
  return Response.json({ ok: true });
}
