import { timingSafeEqual } from "node:crypto";
import { checkNotifications } from "@/server/notifications";

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const expected = Buffer.from(`Bearer ${secret ?? ""}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  if (!secret || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    return Response.json(await checkNotifications(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "notification_check_failed" }, { status: 503 });
  }
}
