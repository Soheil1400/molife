import { describe, expect, it } from "vitest";
import type { DebtRecord } from "@/model/debt";
import { groupDebts, parseDebtDetails, summarizeDebts } from "@/utils/debts";

const open: DebtRecord = {
  id: "open", kind: "payable", name: "Loan", amount: 3_000_000_000,
  jalaliYear: 1404, jalaliMonth: 6, jalaliDay: 31, settledAt: null,
};
const settled: DebtRecord = {
  ...open, id: "settled", kind: "receivable", amount: 70_000,
  jalaliMonth: 7, jalaliDay: 1, settledAt: "2025-10-01T10:00:00Z",
};

describe("debts", () => {
  it("accepts whole Toman amounts and rejects dates that overflow a Jalali month", () => {
    expect(parseDebtDetails({ ...open, name: "  Loan  " })).toMatchObject({ name: "Loan", amount: 3_000_000_000 });
    expect(parseDebtDetails({ ...open, jalaliMonth: 7 })).toBeNull();
    expect(parseDebtDetails({ ...open, amount: 0.5 })).toBeNull();
  });

  it("keeps month groups, settlement history and directional balances consistent", () => {
    const later = { ...open, id: "later", jalaliYear: 1405, amount: 10_000 };
    const records = [later, settled, open];
    expect(groupDebts(records, false).map((group) => group.key)).toEqual([140406, 140506]);
    expect(groupDebts(records, true).map((group) => group.records[0].id)).toEqual(["settled"]);
    expect(summarizeDebts(records)).toEqual({
      payable: { total: 3_000_010_000, outstanding: 3_000_010_000 },
      receivable: { total: 70_000, outstanding: 0 },
    });
  });
});
