import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { pushConfig } from "@/server/push-config";
import { validPushEndpoint } from "@/utils/notification-rules";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json({ publicKey: pushConfig()?.publicKey ?? null }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (body?.action === "status") {
    const subscription = validPushEndpoint(body.endpoint) ? await prisma.pushSubscription.findFirst({
      where: { userId: user.userId, endpoint: body.endpoint }, select: { id: true },
    }) : null;
    return Response.json({ enabled: Boolean(subscription) });
  }
  if (!pushConfig()) return Response.json({ error: "push_not_configured" }, { status: 503 });
  const endpoint = body?.endpoint;
  const p256dh = body?.keys?.p256dh;
  const auth = body?.keys?.auth;
  if (!validPushEndpoint(endpoint) || typeof p256dh !== "string" || typeof auth !== "string" ||
      !/^[A-Za-z0-9_-]+={0,2}$/.test(p256dh) || !/^[A-Za-z0-9_-]+={0,2}$/.test(auth) ||
      Buffer.from(p256dh, "base64url").length !== 65 || Buffer.from(auth, "base64url").length !== 16) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const existing = await prisma.pushSubscription.findUnique({ where: { endpoint } });
  if (existing && existing.userId !== user.userId) return Response.json({ error: "push_owned" }, { status: 409 });
  const locale = body.locale === "en" ? "en" : "fa";
  if (existing) {
    await prisma.pushSubscription.updateMany({ where: { endpoint, userId: user.userId }, data: { p256dh, auth, locale } });
  } else {
    try { await prisma.pushSubscription.create({ data: { userId: user.userId, endpoint, p256dh, auth, locale } }); }
    catch (error) {
      if ((error as { code?: string }).code === "P2002") return Response.json({ error: "push_owned" }, { status: 409 });
      throw error;
    }
  }
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!validPushEndpoint(body?.endpoint)) return Response.json({ error: "invalid" }, { status: 400 });
  await prisma.pushSubscription.deleteMany({ where: { userId: user.userId, endpoint: body.endpoint } });
  return Response.json({ ok: true });
}
