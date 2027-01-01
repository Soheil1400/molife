import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => {
  const findUnique = vi.fn(), updateMany = vi.fn(), deleteMany = vi.fn(), audit = vi.fn();
  const tx = { user: { findUnique, updateMany, deleteMany }, adminAuditLog: { create: audit } };
  return { findUnique, updateMany, deleteMany, audit, run: vi.fn((work: (tx: unknown) => unknown) => work(tx)) };
});
vi.mock("@/server/prisma", () => ({ prisma: { $transaction: mocks.run } }));
import { changeUser } from "./users";

describe("administrative account management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.updateMany.mockResolvedValue({ count: 1 });
    mocks.deleteMany.mockResolvedValue({ count: 1 });
  });
  const user = { email: "user@example.com", isAdmin: false, disabledAt: null };
  it("suspends a normal user and revokes existing sessions atomically", async () => {
    mocks.findUnique.mockResolvedValue(user);
    expect(await changeUser("admin", "user", "suspend")).toBe(true);
    expect(mocks.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: { disabledAt: expect.any(Date), sessionVersion: { increment: 1 } } }));
    expect(mocks.audit).toHaveBeenCalledWith({ data: { actorId: "admin", action: "suspend", target: "user" } });
  });
  it("protects the current administrator, other admins and the demo", async () => {
    expect(await changeUser("admin", "admin", "suspend")).toBe(false);
    for (const record of [{ ...user, isAdmin: true }, { ...user, email: "test@example.com" }]) {
      mocks.findUnique.mockResolvedValue(record);
      expect(await changeUser("admin", "user", "deleteUser", record.email)).toBe(false);
      expect(await changeUser("admin", "user", "suspend")).toBe(false);
    }
    expect(mocks.deleteMany).not.toHaveBeenCalled();
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });
  it("requires suspension and exact email confirmation before a user can be deleted", async () => {
    mocks.findUnique.mockResolvedValue(user);
    expect(await changeUser("admin", "user", "deleteUser", user.email)).toBe(false);
    mocks.findUnique.mockResolvedValue({ ...user, disabledAt: new Date() });
    expect(await changeUser("admin", "user", "deleteUser", "wrong@example.com")).toBe(false);
    expect(mocks.deleteMany).not.toHaveBeenCalled();
    expect(await changeUser("admin", "user", "deleteUser", user.email)).toBe(true);
    expect(mocks.deleteMany).toHaveBeenCalledOnce();
  });
});
