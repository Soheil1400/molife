import { clearSessionCookie, getSession } from "./session";
import { prisma } from "./prisma";

export async function requireUser() {
  const session = await getSession();
  if (!session) {
    await clearSessionCookie().catch(() => undefined);
    return null;
  }
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, isAdmin: true, disabledAt: true, sessionVersion: true },
  });
  if (!user || user.disabledAt || user.sessionVersion !== (session.sessionVersion ?? 0)) {
    // API handlers may revoke a stale cookie; Server Components cannot mutate cookies.
    await clearSessionCookie().catch(() => undefined);
    return null;
  }
  return { userId: user.id, name: user.name, email: user.email, sessionVersion: user.sessionVersion, isAdmin: user.isAdmin };
}
