import { beforeEach, describe, expect, it, vi } from "vitest";
const { getSession, clearSessionCookie, findUnique } = vi.hoisted(() => ({
  getSession: vi.fn(), clearSessionCookie: vi.fn(), findUnique: vi.fn(),
}));
vi.mock("./session", () => ({ getSession, clearSessionCookie }));
vi.mock("./prisma", () => ({ prisma: { user: { findUnique } } }));
import { requireUser } from "./require-user";

describe("live session checks", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    clearSessionCookie.mockResolvedValue(undefined);
    getSession.mockResolvedValue({ userId: "u", sessionVersion: 0 });
  });
  const user = { id: "u", email: "u@example.com", name: "User", isAdmin: false, disabledAt: null, sessionVersion: 0 };
  it("validates the database identity and never trusts a JWT role", async () => {
    getSession.mockResolvedValue({ userId: "u", isAdmin: true });
    findUnique.mockResolvedValue(user);
    expect(await requireUser()).toMatchObject({ isAdmin: false, userId: "u" });
  });
  it("rejects deleted, suspended and revoked sessions", async () => {
    for (const record of [null, { ...user, disabledAt: new Date() }, { ...user, sessionVersion: 1 }]) {
      findUnique.mockResolvedValue(record);
      expect(await requireUser()).toBeNull();
    }
    expect(clearSessionCookie).toHaveBeenCalledTimes(3);
  });
});
