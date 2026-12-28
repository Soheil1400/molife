import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { submitRecordedTransaction, syncOfflineTransactions, refreshQueue, getQueue, discardRejected } from "./queue";

const m = vi.hoisted(() => ({ rows: new Map<string, unknown>(), owner: "A", serverOwner: "A", online: true }));
vi.mock("./store", () => ({
  writeLocal: async (key: string, value: unknown) => { m.rows.set(key,value); },
  writeLocalBatch: async (rows: {key:string;value:unknown}[]) => rows.forEach(row=>m.rows.set(row.key,row.value)),
  deleteLocal: async (key: string) => { m.rows.delete(key); },
  listLocal: async (prefix: string) => [...m.rows].filter(([key])=>key.startsWith(prefix)).map(([key,value])=>({key,value})),
}));
vi.mock("./session", () => ({
  offlineOwner: () => m.owner,
  getOfflineStatus: () => ({ owner:m.owner, online:m.online }),
  currentServerOwner: async () => m.serverOwner,
  setConnection: (value:boolean) => { m.online=value; },
  markStorageError: vi.fn(),
}));
vi.mock("@/utils/client", () => ({ api: vi.fn() }));
const input = {type:"expense" as const, name:"خرید", amount:12000, category:"daily", year:1405, month:10, day:7, accountId:"bank"};
beforeEach(async()=>{m.rows.clear();m.owner="A";m.serverOwner="A";m.online=true;await refreshQueue();});
afterEach(()=>vi.unstubAllGlobals());

describe("durable transaction outbox",()=>{
  it("reuses the exact operation key after an ambiguous acknowledgement and removes only on success",async()=>{
    const send=vi.fn().mockRejectedValueOnce(new Error("lost response")).mockImplementationOnce(async (_url, init) => Response.json({transaction:{id:"tx"}}, {headers: {"X-Molife-Operation": init.headers["X-Molife-Operation"]}}));
    vi.stubGlobal("fetch",send);
    expect(await submitRecordedTransaction(input)).toEqual({queued:true,confirmed:0});
    const id=getQueue()[0].id;
    expect(await syncOfflineTransactions()).toBe(1);
    expect(getQueue()).toHaveLength(0);
    expect(send.mock.calls.map(([,init])=>init.headers["X-Molife-Operation"])).toEqual([id,id]);
    expect(send.mock.calls[0][1].body).toBe(send.mock.calls[1][1].body);
  });
  it("retains a successful response without a durable receipt acknowledgement",async()=>{
    vi.stubGlobal("fetch",vi.fn().mockResolvedValue(Response.json({transaction:{id:"tx"}})));
    expect(await submitRecordedTransaction(input)).toMatchObject({queued:true});
    expect(getQueue()).toHaveLength(1);
  });
  it("never sends another user's outbox; retains validation errors for explicit review",async()=>{
    m.serverOwner="B";
    const send=vi.fn().mockResolvedValue(Response.json({error:"account_changed"},{status:400}));
    vi.stubGlobal("fetch",send);
    await submitRecordedTransaction(input);
    expect(send).not.toHaveBeenCalled();
    m.serverOwner="A";
    await syncOfflineTransactions();
    expect(getQueue()[0].status).toBe("rejected");
    send.mockClear();
    expect(await syncOfflineTransactions()).toBe(0);
    expect(send).not.toHaveBeenCalled();
    await discardRejected(getQueue()[0].id);
    expect(getQueue()).toHaveLength(0);
  });
});
