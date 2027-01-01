import { compare } from "bcryptjs";
import { prisma } from "@/server/prisma";
import { ADMIN_SESSION_SECONDS, setSessionCookie } from "@/server/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.disabledAt || !(await compare(password, user.passwordHash))) {
    return Response.json({ error: "loginFailed" }, { status: 401 });
  }

  await prisma.user.updateMany({ where: { id: user.id, disabledAt: null, sessionVersion: user.sessionVersion }, data: { lastSeenAt: new Date() } });

  await setSessionCookie({
    userId: user.id,
    email: user.email,
    name: user.name,
    sessionVersion: user.sessionVersion,
  }, user.isAdmin ? ADMIN_SESSION_SECONDS : undefined);

  return Response.json({
    user: { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin },
  });
}
