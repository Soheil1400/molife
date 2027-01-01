import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => {
  const findUnique = vi.fn(), updateMany = vi.fn(), deleteMany = vi.fn(), audit = vi.fn(), accounts = vi.fn(), banks = vi.fn(), assets = vi.fn(), markets = vi.fn();
  const tx = { user: { findUnique, updateMany, deleteMany }, adminAuditLog: { create: audit } };
  return { findUnique, updateMany, deleteMany, audit, accounts, banks, assets, markets, run: vi.fn((work: (tx: unknown) => unknown) => work(tx)) };
});
vi.mock("@/server/prisma", () => ({ prisma: { $transaction: mocks.run, user: { findUnique: mocks.findUnique }, bankAccount: { findMany: mocks.accounts }, bank: { findMany: mocks.banks }, asset: { findMany: mocks.assets }, marketItem: { findMany: mocks.markets }, adminAuditLog: { create: mocks.audit } } }));
import { compare } from "bcryptjs";
import { changeUser, getAdminUserDetails, resetAdminUserPassword } from "./users";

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
  it("hashes a reset password and revokes sessions without recording the secret", async () => {
    const password = "new-strong-secret-2027";
    mocks.findUnique.mockResolvedValue(user);
    expect(await resetAdminUserPassword("admin", "user", password)).toBe(true);
    const data = mocks.updateMany.mock.calls[0][0].data;
    expect(await compare(password, data.passwordHash)).toBe(true);
    expect(data.sessionVersion).toEqual({ increment: 1 });
    expect(mocks.audit).toHaveBeenCalledWith({ data: { actorId: "admin", action: "resetPassword", target: "user" } });
  });
  it("rejects weak passwords and protected accounts", async () => {
    expect(await resetAdminUserPassword("admin", "user", "short")).toBe(false);
    for (const record of [{ ...user, isAdmin: true }, { ...user, email: "test@example.com" }]) {
      mocks.findUnique.mockResolvedValue(record);
      expect(await resetAdminUserPassword("admin", "user", "new-strong-secret-2027")).toBe(false);
    }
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

describe("user detail visuals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.findUnique.mockResolvedValue({ _count: { bankAccounts: 2, assets: 2 } });
  });
  it("returns a bank catalog logo and a fallback without exposing additional account data", async () => {
    mocks.accounts.mockResolvedValue([{ id: "a", name: "Bank", bankSlug: "blubank", balance: 25, isDefault: false }, { id: "b", name: "Cash", bankSlug: "cash", balance: 2, isDefault: false }]);
    mocks.banks.mockResolvedValue([{ id: "blubank", logo: "/brands/banks/blubank.png" }]);
    const result = await getAdminUserDetails("admin", "owner", "bankAccounts", 0);
    expect(result?.rows[0].visual).toEqual({ kind: "bank", logo: "/brands/banks/blubank.png" });
    expect(result?.rows[1].visual).toEqual({ kind: "bank", logo: undefined });
    expect(mocks.accounts).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: "owner" } }));
    expect(mocks.audit).toHaveBeenCalledWith({ data: { actorId: "admin", action: "viewUser", target: "owner:bankAccounts" } });
  });
  it("looks up existing symbols in a single batch, including the gold alias", async () => {
    mocks.assets.mockResolvedValue([{ id: "a", type: "gold_global", name: "Gold", quantity: 1, buyPrice: 1 }, { id: "b", type: "cash", name: "Cash", quantity: 2, buyPrice: null }]);
    mocks.markets.mockResolvedValue([{ id: "gold", logo: "/brands/gold.svg" }]);
    const result = await getAdminUserDetails("admin", "owner", "assets", 0);
    expect(mocks.markets).toHaveBeenCalledWith({ where: { id: { in: ["gold"] } }, select: { id: true, logo: true } });
    expect(result?.rows[0].visual).toEqual({ kind: "asset", type: "gold_global", logo: "/brands/gold.svg" });
    expect(result?.rows[1].visual).toEqual({ kind: "asset", type: "cash", logo: undefined });
  });
});
