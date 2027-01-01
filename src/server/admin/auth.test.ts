import { beforeEach, describe, expect, it, vi } from "vitest";
const requireUser = vi.hoisted(() => vi.fn());
vi.mock("@/server/require-user", () => ({ requireUser }));
import { requireAdmin, sameOriginAdminMutation } from "./auth";

describe("admin access", () => {
  beforeEach(() => requireUser.mockReset());
  it("denies guests, ordinary users, and demo even if the demo was incorrectly marked admin", async () => {
    for (const user of [null, { isAdmin: false, email: "u@example.com" }, { isAdmin: true, email: "test@example.com" }]) {
      requireUser.mockResolvedValue(user);
      expect(await requireAdmin()).toBeNull();
    }
  });
  it("permits an authenticated database-admin identity", async () => {
    const user = { userId: "admin", isAdmin: true, email: "admin@example.com" };
    requireUser.mockResolvedValue(user);
    expect(await requireAdmin()).toEqual(user);
  });
  it("rejects cross-origin and missing-origin mutations", () => {
    const request = (origin?: string) => new Request("https://molife.example/api/admin", { method: "POST", headers: origin ? { origin } : {} });
    expect(sameOriginAdminMutation(request("https://other.example"))).toBe(false);
    expect(sameOriginAdminMutation(request())).toBe(false);
    expect(sameOriginAdminMutation(request("https://molife.example"))).toBe(true);
  });
});
