import { describe, it, expect } from "vitest";
import { priceReached, tehranReminderDate, validPushEndpoint } from "@/utils/notification-rules";
describe("notification rules", () => {
  it("checks both alert directions and rejects stale data", () => {
    expect(priceReached({ price: 105, stale: false }, 100, "above")).toBe(true);
    expect(priceReached({ price: 95, stale: false }, 100, "below")).toBe(true);
    expect(priceReached({ price: 99, stale: false }, 100, "above")).toBe(false);
    expect(priceReached({ price: 105, stale: true }, 100, "above")).toBe(false);
    expect(priceReached(undefined, 100, "above")).toBe(false);
  });
  it("uses Tehran calendar days even across UTC midnight", () => {
    expect(tehranReminderDate(new Date("2026-12-23T21:00:00Z"))).toEqual({ jalaliYear: 1405, jalaliMonth: 10, jalaliDay: 3 });
    expect(tehranReminderDate(new Date("2026-12-23T21:00:00Z"), 3)).toEqual({ jalaliYear: 1405, jalaliMonth: 10, jalaliDay: 6 });
  });
  it("accepts known browser push hosts only", () => {
    expect(validPushEndpoint("https://fcm.googleapis.com/fcm/send/abc")).toBe(true);
    expect(validPushEndpoint("https://web.push.apple.com/abc")).toBe(true);
    expect(validPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/x")).toBe(true);
    expect(validPushEndpoint("http://127.0.0.1/")).toBe(false);
    expect(validPushEndpoint("https://fcm.googleapis.com.evil.test/")).toBe(false);
  });
});
