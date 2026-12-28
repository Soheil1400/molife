import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/server/session-cookie";
import { readSessionToken } from "@/server/session";

const PUBLIC_PATHS = ["/", "/login", "/register"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const isPublic = PUBLIC_PATHS.includes(pathname);
  const isAuthApi = pathname.startsWith("/api/auth");
  const isCron = pathname === "/api/cron/notifications";
  const isMediaApi = pathname.startsWith("/api/media/");
  const isStatic =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/brands") ||
    pathname.startsWith("/fonts") ||
    pathname.startsWith("/icons") ||
    pathname.startsWith("/splash") ||
    pathname.startsWith("/icon") ||
    pathname.startsWith("/apple-icon") ||
    pathname === "/favicon.ico" ||
    pathname === "/sw.js" ||
    pathname === "/manifest.webmanifest";

  // Only offline snapshot / replay requests carry an expected-account header.
  // Never authorize from this header itself; compare against the signed cookie.
  const expectedOwner = request.headers.get("X-Molife-Owner");
  if (expectedOwner && !isStatic && !isAuthApi) {
    const session = await readSessionToken(request.cookies.get(SESSION_COOKIE)?.value);
    if (!session || session.userId !== expectedOwner) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  if (isStatic || isAuthApi || isMediaApi || isCron) {
    return NextResponse.next();
  }

  if (!hasSession && !isPublic && !pathname.startsWith("/api/")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (!hasSession && pathname.startsWith("/api/") && !isAuthApi) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (hasSession && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};