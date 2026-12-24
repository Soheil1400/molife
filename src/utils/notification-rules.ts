import type { MarketQuote } from "@/model/market";
export type AlertDirection = "above" | "below";
export function priceReached(quote: Pick<MarketQuote, "price" | "stale"> | undefined, target: number, direction: string) {
  return Boolean(quote && !quote.stale && Number.isFinite(quote.price) && quote.price > 0 &&
    (direction === "above" ? quote.price >= target : direction === "below" && quote.price <= target));
}
export function tehranReminderDate(now: Date, plusDays = 0) {
  const format = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
    timeZone: "Asia/Tehran", year: "numeric", month: "numeric", day: "numeric",
  });
  const fields = Object.fromEntries(format.formatToParts(new Date(now.getTime() + plusDays * 86400000)).map((part) => [part.type, Number(part.value)]));
  return { jalaliYear: fields.year, jalaliMonth: fields.month, jalaliDay: fields.day };
}

export function validPushEndpoint(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2000) return false;
  try {
    const url = new URL(value);
    const host = url.hostname;
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      (host === "fcm.googleapis.com" || host === "android.googleapis.com" ||
       host.endsWith(".push.apple.com") || host === "web.push.apple.com" ||
       host === "updates.push.services.mozilla.com" || host.endsWith(".push.services.mozilla.com") ||
       host.endsWith(".notify.windows.com"));
  } catch { return false; }
}
