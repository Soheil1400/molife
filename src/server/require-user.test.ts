import { beforeEach, describe, expect, it, vi } from "vitest";
const { getSession, clearSessionCookie, findUnique, updateMany } = vi.hoisted(() => ({
  getSession: vi.fn(), clearSessionCookie: vi.fn(), findUnique: vi.fn(), updateMany: vi.fn(),
}));
vi.mock("./session", () => ({ getSession, clearSessionCookie }));
vi.mock("./prisma", () => ({ prisma: { user: { findUnique, updateMany } } }));
import { requireUser } from "./require-user";

describe("live session checks", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    clearSessionCookie.mockResolvedValue(undefined);
    updateMany.mockResolvedValue({ count: 1 });
    getSession.mockResolvedValue({ userId: "u", sessionVersion: 0 });
  });
  const user = { id: "u", email: "u@example.com", name: "User", isAdmin: false, disabledAt: null, sessionVersion: 0 };
  it("validates the database identity and never trusts a JWT role", async () => {
    getSession.mockResolvedValue({ userId: "u", isAdmin: true });
    findUnique.mockResolvedValue(user);
    expect(await requireUser()).toMatchObject({ isAdmin: false, userId: "u" });
  });
  it("tracks authenticated activity no more than every five minutes", async () => {
    findUnique.mockResolvedValue({ ...user, lastSeenAt: null });
    await requireUser();
    expect(updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: { lastSeenAt: expect.any(Date) } }));
    updateMany.mockClear();
    findUnique.mockResolvedValue({ ...user, lastSeenAt: new Date() });
    await requireUser();
    expect(updateMany).not.toHaveBeenCalled();
  });
  it("does not let a presence write failure interrupt a valid session", async () => {
    findUnique.mockResolvedValue({ ...user, lastSeenAt: new Date(Date.now() - 6 * 60_000) });
    updateMany.mockRejectedValue(new Error("fixture write failure"));
    expect(await requireUser()).toMatchObject({ userId: "u" });
    expect(clearSessionCookie).not.toHaveBeenCalled();
  });
  it("rejects deleted, suspended and revoked sessions", async () => {
    for (const record of [null, { ...user, disabledAt: new Date() }, { ...user, sessionVersion: 1 }]) {
      findUnique.mockResolvedValue(record);
      expect(await requireUser()).toBeNull();
    }
    expect(clearSessionCookie).toHaveBeenCalledTimes(3);
    expect(updateMany).not.toHaveBeenCalled();
  });
});
