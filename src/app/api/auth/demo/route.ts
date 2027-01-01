import { prisma } from "@/server/prisma";
import { setSessionCookie } from "@/server/session";
import { DEMO_EMAIL, DEMO_PROFILE, demoProfileNeedsFill } from "@/utils/demo-profile";

export async function POST() {
  const existing = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (!existing || existing.disabledAt || existing.isAdmin) {
    return Response.json({ error: "demoUnavailable" }, { status: 404 });
  }

  const user = demoProfileNeedsFill(existing)
    ? await prisma.user.update({
        where: { id: existing.id },
        data: DEMO_PROFILE,
      })
    : existing;

  await setSessionCookie({
    userId: user.id,
    email: user.email,
    name: user.name,
    sessionVersion: user.sessionVersion,
  });

  return Response.json({
    user: { id: user.id, name: user.name, email: user.email },
  });
}
