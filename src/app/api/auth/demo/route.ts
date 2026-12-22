import { prisma } from "@/server/prisma";
import { setSessionCookie } from "@/server/session";

const DEMO_EMAIL = "test@example.com";

export async function POST() {
  const user = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (!user) {
    return Response.json({ error: "demoUnavailable" }, { status: 404 });
  }

  await setSessionCookie({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  return Response.json({
    user: { id: user.id, name: user.name, email: user.email },
  });
}
