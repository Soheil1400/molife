/** @vitest-environment node */

import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

function request(path: string, cookie?: string) {
  const headers = cookie ? { cookie } : undefined;
  return new NextRequest(new URL(path, "http://localhost:3001"), { headers });
}

describe("proxy", () => {
  it("lets public pages and static assets through", async () => {
    expect((await proxy(request("/login"))).status).toBe(200);
    expect((await proxy(request("/brands/tether.svg"))).status).toBe(200);
    expect((await proxy(request("/icons/icon-192.png"))).status).toBe(200);
  });

  it("redirects guests away from app pages", async () => {
    const response = await proxy(request("/home"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3001/login");
  });

  it("rejects unauthenticated API calls", async () => {
    const response = await proxy(request("/api/assets"));
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: "Unauthorized" });
  });

  it("sends signed-in users from login to home", async () => {
    const response = await proxy(request("/login", "mm_session=token"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3001/home");
  });
});
