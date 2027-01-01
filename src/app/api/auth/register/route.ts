import { hash } from "bcryptjs";
import { prisma } from "@/server/prisma";
import { setSessionCookie } from "@/server/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!name || !email || password.length < 6) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return Response.json({ error: "emailTaken" }, { status: 409 });
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hash(password, 10),
      lastSeenAt: new Date(),
    },
  });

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
