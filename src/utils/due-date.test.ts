import { describe, expect, it } from "vitest";
import { daysPastDue, daysUntilDue, isPastDue } from "@/utils/due-date";

describe("due dates", () => {
  it("counts Jalali days after the due date", () => {
    expect(isPastDue({ jalaliYear: 1405, jalaliMonth: 10, jalaliDay: 5 }, { year: 1405, month: 11, day: 1 })).toBe(true);
    expect(daysPastDue({ jalaliYear: 1405, jalaliMonth: 10, jalaliDay: 5 }, { year: 1405, month: 11, day: 1 })).toBe(26);
    expect(daysPastDue({ jalaliYear: 1405, jalaliMonth: 10, jalaliDay: 5 }, { year: 1405, month: 10, day: 5 })).toBe(0);
  });

  it("counts Jalali days remaining until the due date", () => {
    expect(daysUntilDue({ jalaliYear: 1405, jalaliMonth: 11, jalaliDay: 1 }, { year: 1405, month: 10, day: 5 })).toBe(26);
    expect(daysUntilDue({ jalaliYear: 1405, jalaliMonth: 10, jalaliDay: 5 }, { year: 1405, month: 10, day: 5 })).toBe(0);
    expect(daysUntilDue({ jalaliYear: 1405, jalaliMonth: 10, jalaliDay: 5 }, { year: 1405, month: 11, day: 1 })).toBe(0);
  });
});
