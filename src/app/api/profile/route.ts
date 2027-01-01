import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { ADMIN_SESSION_SECONDS, setSessionCookie } from "@/server/session";
import { parseProfileInput, type UserProfile } from "@/utils/profile";

const profileSelect = {
  name: true,
  email: true,
  lastName: true,
  job: true,
  age: true,
  goalTitle: true,
  goalAmount: true,
} as const;

function toProfile(user: {
  name: string;
  lastName: string | null;
  job: string | null;
  age: number | null;
  goalTitle: string | null;
  goalAmount: number | null;
}): UserProfile {
  return {
    firstName: user.name,
    lastName: user.lastName ?? "",
    job: user.job ?? "",
    age: user.age,
    goalTitle: user.goalTitle ?? "",
    goalAmount: user.goalAmount,
  };
}

export async function GET() {
  const session = await requireUser();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: profileSelect,
  });
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json({ profile: toProfile(user), isAdmin: session.isAdmin });
}

export async function PATCH(request: Request) {
  const session = await requireUser();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const profile = parseProfileInput(body);
  if (!profile) return Response.json({ error: "invalid" }, { status: 400 });

  const user = await prisma.user.update({
    where: { id: session.userId },
    data: {
      name: profile.firstName,
      lastName: profile.lastName || null,
      job: profile.job || null,
      age: profile.age,
      goalTitle: profile.goalTitle || null,
      goalAmount: profile.goalAmount,
    },
    select: profileSelect,
  });

  if (user.name !== session.name) {
    await setSessionCookie({
      userId: session.userId,
      email: user.email,
      name: user.name,
      sessionVersion: session.sessionVersion,
    }, session.isAdmin ? ADMIN_SESSION_SECONDS : undefined);
  }

  return Response.json({ profile: toProfile(user), isAdmin: session.isAdmin });
}
