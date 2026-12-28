import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { OfflineIdentity } from "./session";
const rows = vi.hoisted(() => new Map<string, unknown>());
vi.mock("./store", () => ({
  readLocal: async (key: string) => rows.get(key),
  writeLocal: async (key: string, value: unknown) => { rows.set(key, value); },
  writeLocalBatch: async (batch: { key: string; value: unknown }[]) => { for (const row of batch) rows.set(row.key, row.value); },
  deleteLocal: async (key: string) => { rows.delete(key); },
  clearLocalPrefix: async (prefix: string) => { for (const key of rows.keys()) if (key.startsWith(prefix)) rows.delete(key); },
}));
beforeEach(() => { vi.resetModules(); rows.clear(); localStorage.clear(); });
afterEach(() => vi.unstubAllGlobals());
describe("offline identity", () => {
  it("only grants offline access after a verified opt-in, and clears snapshots on logout", async () => {
    const session = await import("./session");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ user: { userId: "A" }, offlineProtocol: 1 })));
    expect(await session.prepareOfflineSession()).toBe(true);
    expect(session.offlineOwner()).toBeNull();
    await session.setOfflineEnabled(true);
    expect(session.offlineOwner()).toBe("A");
    rows.set("read:A:/api/profile", { name: "test" });
    await session.endOfflineSession(true);
    expect(session.offlineOwner()).toBeNull();
    expect(rows.has("read:A:/api/profile")).toBe(false);
    expect(rows.has("active")).toBe(false);
  });
  it("restores a valid saved grant, but denies expired or explicitly revoked access", async () => {
    const session = await import("./session");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    rows.set("active", { owner: "A", enabled: true, verifiedAt: Date.now() } satisfies OfflineIdentity);
    expect(await session.prepareOfflineSession()).toBe(true);
    expect(session.offlineOwner()).toBe("A");
    vi.resetModules();
    const expired = await import("./session");
    rows.set("active", { owner: "A", enabled: true, verifiedAt: Date.now() - expired.OFFLINE_MAX_AGE - 1000 });
    expect(await expired.prepareOfflineSession()).toBe(false);
    expect(expired.offlineOwner()).toBeNull();
    vi.resetModules();
    const revoked = await import("./session");
    rows.set("active", { owner: "A", enabled: true, verifiedAt: Date.now() });
    localStorage.setItem("molife-offline-revoked", "1");
    expect(await revoked.prepareOfflineSession()).toBe(false);
    expect(revoked.offlineOwner()).toBeNull();
  });
});
