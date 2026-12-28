import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Transaction } from "@/generated/prisma/client";
import { createTransactionOnce, ReceiptConflict } from "./offline-transaction-receipt";
const m = vi.hoisted(()=>({receipt: null as null | {requestHash:string;transactionId:string}, createReceipt:vi.fn(), tx:vi.fn(), findFirst:vi.fn()}));
vi.mock("@/server/prisma",()=>({prisma:{
  offlineTransactionReceipt:{findUnique:vi.fn(async()=>m.receipt)},
  transaction:{findFirst:m.findFirst},
  $transaction:m.tx,
}}));
const id="a1234567-1234-4123-8123-a123456789ab";
const row={id:"transaction"} as Transaction;
beforeEach(()=>{
  m.receipt=null; vi.clearAllMocks();
  m.findFirst.mockResolvedValue(row);
  m.createReceipt.mockImplementation(async ({data})=>{m.receipt=data;return data;});
  m.tx.mockImplementation(async fn=>fn({offlineTransactionReceipt:{create:m.createReceipt}}));
});
describe("offline transaction receipt",()=>{
  it("does not repeat ledger creation after an acknowledgement is lost or original row deleted",async()=>{
    const create=vi.fn(async()=>row);
    expect(await createTransactionOnce("A",id,"same",create)).toBe(row);
    expect(await createTransactionOnce("A",id,"same",create)).toBe(row);
    m.findFirst.mockResolvedValue(null);
    expect(await createTransactionOnce("A",id,"same",create)).toBeNull();
    expect(create).toHaveBeenCalledTimes(1);
    await expect(createTransactionOnce("A",id,"changed",create)).rejects.toBeInstanceOf(ReceiptConflict);
  });
});
