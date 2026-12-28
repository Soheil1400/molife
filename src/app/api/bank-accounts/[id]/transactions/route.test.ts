import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { recordedTransactions } from "@/server/recorded-transactions";
import { jalaliRangeConditions } from "@/server/report-where";

const mocks = vi.hoisted(() => ({ requireUser: vi.fn(), findFirst: vi.fn(), findMany: vi.fn() }));
vi.mock("@/server/require-user", () => ({ requireUser: mocks.requireUser }));
vi.mock("@/server/prisma", () => ({ prisma: { bankAccount: { findFirst: mocks.findFirst }, transaction: { findMany: mocks.findMany } } }));
const request = (query: string) => new Request("https://example.test/api/bank-accounts/account-1/transactions?" + query);
const ctx = { params: Promise.resolve({ id: "account-1" }) };
const scope = [recordedTransactions, { OR: [{ accountId: "account-1" }, { toAccountId: "account-1" }] }];

describe("bank account transaction period filtering", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.requireUser.mockResolvedValue({ userId: "owner" });
    mocks.findFirst.mockResolvedValue({ id: "account-1" });
  });
  it("uses explicit historic Jalali month bounds, keeps transfers, and returns all recorded account years", async () => {
    mocks.findMany.mockResolvedValueOnce([{ id: "tx" }]).mockResolvedValueOnce([{ jalaliYear: 1405 }, { jalaliYear: 1401 }]);
    const response = await GET(request("range=month&from=1401/01/01&to=1401/01/31"), ctx);
    expect(response.status).toBe(200);
    expect(mocks.findMany).toHaveBeenNthCalledWith(1, expect.objectContaining({
      where: { userId: "owner", AND: [...scope, ...jalaliRangeConditions({year: 1401,month: 1,day: 1}, {year: 1401,month: 1,day: 31})] },
      skip: 0, take: 21,
    }));
    expect(mocks.findMany).toHaveBeenNthCalledWith(2, expect.objectContaining({ where: { userId: "owner", AND: scope }, distinct: ["jalaliYear"] }));
    expect(await response.json()).toEqual({ transactions: [{id:"tx"}], hasMore: false, years: [1405,1401] });
  });
  it("keeps pagination scoped to the same selection and does not repeat the years query", async () => {
    mocks.findMany.mockResolvedValue(Array.from({length: 21}, (_,i)=>({id:String(i)})));
    const result = await GET(request("range=year&from=1405/01/01&to=1405/12/29&skip=20"), ctx);
    expect(result.status).toBe(200);
    expect(mocks.findMany).toHaveBeenCalledTimes(1);
    expect(mocks.findMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 20, take: 21 }));
    const data = await result.json();
    expect(data.transactions).toHaveLength(20); expect(data.hasMore).toBe(true);
    expect(data.years).toBeUndefined();
  });
  it("rejects a partial or invalid explicit range rather than returning all history", async () => {
    expect((await GET(request("range=month&from=1405/01/01"), ctx)).status).toBe(400);
    expect((await GET(request("range=month&from=1405/01/02&to=1405/01/31"), ctx)).status).toBe(400);
    expect((await GET(request("range=year&from=1405/01/01&to=1405/07/01"), ctx)).status).toBe(400);
    expect(mocks.findMany).not.toHaveBeenCalled();
  });
  it("allows all history and legacy custom ranges and rejects another user's account", async () => {
    mocks.findMany.mockResolvedValue([]);
    expect((await GET(request("range=all"), ctx)).status).toBe(200);
    expect(mocks.findMany).toHaveBeenNthCalledWith(1, expect.objectContaining({ where: { userId: "owner", AND: scope } }));
    expect((await GET(request("range=custom&fromYear=1405&fromMonth=10&fromDay=2&toYear=1405&toMonth=10&toDay=3"), ctx)).status).toBe(200);
    mocks.findFirst.mockResolvedValueOnce(null);
    expect((await GET(request("range=all"), ctx)).status).toBe(404);
  });
});
