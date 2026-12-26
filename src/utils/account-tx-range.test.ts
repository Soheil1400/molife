import { describe, expect, it } from "vitest";
import { resolveAccountTxRange } from "@/utils/account-tx-range";
import { getJalaliParts } from "@/utils/jalali";

describe("account transaction range", () => {
  it("returns no bounds for all transactions", () => {
    expect(resolveAccountTxRange("all", { year: 1405, month: 10, day: 5 })).toBeNull();
  });

  it("covers the current Jalali day", () => {
    const range = resolveAccountTxRange("day", { year: 1405, month: 10, day: 5 });
    expect(range).not.toBeNull();
    expect(getJalaliParts(range!.gte)).toEqual({ year: 1405, month: 10, day: 5 });
    expect(getJalaliParts(range!.lte)).toEqual({ year: 1405, month: 10, day: 5 });
  });

  it("swaps a reversed custom range", () => {
    const range = resolveAccountTxRange(
      "custom",
      { year: 1405, month: 10, day: 5 },
      {
        from: { year: 1405, month: 10, day: 10 },
        to: { year: 1405, month: 10, day: 2 },
      },
    );
    expect(getJalaliParts(range!.gte)).toEqual({ year: 1405, month: 10, day: 2 });
    expect(getJalaliParts(range!.lte)).toEqual({ year: 1405, month: 10, day: 10 });
  });
});
