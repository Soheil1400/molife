import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { recordedTransactions } from "@/server/recorded-transactions";
const { requireUser, findMany } = vi.hoisted(() => ({ requireUser: vi.fn(), findMany: vi.fn() }));
vi.mock("@/server/require-user", () => ({ requireUser }));
vi.mock("@/server/prisma", () => ({ prisma: { transaction: { findMany } } }));
const request = (params = "period=month&from=1405/01/01&to=1405/01/31") => new Request("https://example.test/api/reports?" + params);
describe("reports API", () => {
  beforeEach(() => { vi.resetAllMocks(); requireUser.mockResolvedValue({ userId: "owner" }); });
  it("requires authentication and a valid aligned range", async () => {
    requireUser.mockResolvedValueOnce(null);
    expect((await GET(request())).status).toBe(401);
    expect((await GET(request("period=month&from=1405/01/02&to=1405/01/31"))).status).toBe(400);
    expect(findMany).not.toHaveBeenCalled();
  });
  it("queries only owned recorded expenses and income, aggregates previous period by account and category", async () => {
    const row = { type: "expense", category: "daily", accountId: "bank", amount: 100, jalaliYear: 1404, jalaliMonth: 12, jalaliDay: 29 };
    findMany.mockResolvedValueOnce([row, { ...row, amount: 50 }, { ...row, accountId: null }, { ...row, id: "current", jalaliYear: 1405, jalaliMonth: 1, jalaliDay: 31 }]).mockResolvedValueOnce([{ jalaliYear: 1405 }, { jalaliYear: 1404 }, { jalaliYear: 1401 }]);
    const response = await GET(request());
    expect(response.status).toBe(200);
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ userId: "owner", type: { in: ["income", "expense"] }, AND: expect.arrayContaining([recordedTransactions]) }) }));
    const data = await response.json();
    expect(data.transactions.map((tx: { id: string }) => tx.id)).toEqual(["current"]);
    expect(data.years).toEqual([1405, 1404, 1401]);
    expect(findMany).toHaveBeenCalledWith({ where: { userId: "owner", ...recordedTransactions, type: { in: ["income", "expense"] } }, distinct: ["jalaliYear"], select: { jalaliYear: true }, orderBy: { jalaliYear: "desc" } });
    expect(data.previous).toEqual([{ type: "expense", category: "daily", accountId: "bank", amount: 150 }, { type: "expense", category: "daily", accountId: null, amount: 100 }]);
  });
});
