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
    select: { id: true, name: true, email: true, isAdmin: true, disabledAt: true, sessionVersion: true, lastSeenAt: true },
  });
  if (!user || user.disabledAt || user.sessionVersion !== (session.sessionVersion ?? 0)) {
    // API handlers may revoke a stale cookie; Server Components cannot mutate cookies.
    await clearSessionCookie().catch(() => undefined);
    return null;
  }
  // Approximate last authenticated online activity, with at most one write per five minutes.
  const now = new Date();
  const cutoff = new Date(now.getTime() - 5 * 60_000);
  if (!user.lastSeenAt || user.lastSeenAt < cutoff) {
    await prisma.user.updateMany({
      where: { id: user.id, disabledAt: null, sessionVersion: user.sessionVersion,
        OR: [{ lastSeenAt: null }, { lastSeenAt: { lt: cutoff } }] },
      data: { lastSeenAt: now },
    }).catch(() => { /* Presence must not interrupt an otherwise valid session. */ });
  }
  return { userId: user.id, name: user.name, email: user.email, sessionVersion: user.sessionVersion, isAdmin: user.isAdmin };
}
