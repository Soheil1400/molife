import { requireUser } from "@/server/require-user";
import { DEMO_EMAIL } from "@/utils/demo-profile";

export async function requireAdmin() {
  const user = await requireUser();
  return user?.isAdmin && user.email !== DEMO_EMAIL ? user : null;
}

export function sameOriginAdminMutation(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}

export function adminJson(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}
