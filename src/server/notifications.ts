import { sendNotification } from "web-push";
import { prisma } from "@/server/prisma";
import { pushConfig } from "@/server/push-config";
import { getMarketCatalogMap } from "@/server/market-catalog";
import { getMarketQuotes } from "@/server/markets";
import { formatMarketPrice } from "@/utils/format";
import { marketLabelById } from "@/utils/market-catalog";
import { priceReached, tehranReminderDate, validPushEndpoint } from "@/utils/notification-rules";
import type { PushSubscription } from "@/generated/prisma/client";

type Payload = { title: string; body: string; url: string; tag: string };
type Delivery = "sent" | "gone" | "retry";

async function deliver(sub: PushSubscription, tag: string, payload: Payload): Promise<Delivery> {
  const id = `${sub.id}:${tag}`;
  if (!validPushEndpoint(sub.endpoint)) return "gone";
  const config = pushConfig();
  if (!config) return "retry";
  // A unique row claims the event before sending, preventing duplicate concurrent cron runs.
  try { await prisma.notificationDelivery.create({ data: { id, subscriptionId: sub.id } }); }
  catch {
    const existing = await prisma.notificationDelivery.findUnique({ where: { id } });
    return existing?.sentAt ? "sent" : "retry";
  }
  try {
    const current = await prisma.pushSubscription.findFirst({ where: { id: sub.id, userId: sub.userId } });
    if (!current) return "gone";
    await sendNotification(
      { endpoint: current.endpoint, keys: { p256dh: current.p256dh, auth: current.auth } },
      JSON.stringify(payload),
      { TTL: 3600, timeout: 10_000, vapidDetails: config },
    );
    await prisma.notificationDelivery.update({ where: { id }, data: { sentAt: new Date() } });
    return "sent";
  } catch (error) {
    const code = (error as { statusCode?: number }).statusCode;
    if (code === 404 || code === 410) {
      await prisma.pushSubscription.deleteMany({ where: { id: sub.id, userId: sub.userId } });
      return "gone";
    }
    await prisma.notificationDelivery.deleteMany({ where: { id, sentAt: null } });
    return "retry";
  }
}

export async function checkNotifications(now = new Date()) {
  if (!pushConfig()) throw new Error("push_not_configured");
  await prisma.notificationDelivery.deleteMany({ where: { sentAt: null, createdAt: { lt: new Date(now.getTime() - 15 * 60_000) } } });
  // Only process alerts and loans belonging to users with an opted-in device.
  const [alerts, loans] = await Promise.all([
    prisma.priceAlert.findMany({
      where: { triggeredAt: null, user: { disabledAt: null, pushSubscriptions: { some: {} } } },
      include: { user: { select: { pushSubscriptions: true } } },
    }),
    prisma.transaction.findMany({
      where: {
        loanPlanId: { not: null }, loanPaidAt: null, user: { disabledAt: null, pushSubscriptions: { some: {} } },
        OR: [tehranReminderDate(now), tehranReminderDate(now, 3)],
      },
      include: { user: { select: { pushSubscriptions: true } } },
    }),
  ]);

  let delivered = 0;
  let triggered = 0;
  const today = tehranReminderDate(now);
  // Loans are independent of market provider availability.
  for (const loan of loans) {
    const dueToday = loan.jalaliYear === today.jalaliYear && loan.jalaliMonth === today.jalaliMonth && loan.jalaliDay === today.jalaliDay;
    const tag = `loan:${loan.id}:${loan.jalaliYear}-${loan.jalaliMonth}-${loan.jalaliDay}:${dueToday ? "today" : "3days"}`;
    for (const sub of loan.user.pushSubscriptions) {
      const fa = sub.locale !== "en";
      if (await deliver(sub, tag, {
        tag, url: "/loans", title: fa ? "یادآوری سررسید وام" : "Loan reminder",
        body: dueToday ? (fa ? "امروز سررسید قسط وام شماست." : "Your loan installment is due today.")
          : (fa ? "سه روز دیگر سررسید قسط وام شماست." : "Your loan installment is due in three days."),
      }) === "sent") delivered++;
    }
  }

  if (alerts.length) {
    const catalog = await getMarketCatalogMap();
    const ids = [...new Set(alerts.map((alert) => alert.marketId))];
    const quotes = new Map((await getMarketQuotes(ids).catch(() => [])).map((quote) => [quote.id, quote]));
    for (const alert of alerts) {
      const quote = quotes.get(alert.marketId);
      if (!quote || !priceReached(quote, alert.target, alert.direction)) continue;
      const tag = `price:${alert.id}:${alert.updatedAt.getTime()}`;
      const results: Delivery[] = [];
      for (const sub of alert.user.pushSubscriptions) {
        const locale = sub.locale === "en" ? "en" : "fa";
        const name = marketLabelById(catalog, alert.marketId, locale);
        const price = formatMarketPrice(alert.target, quote.unit, locale, quote.unit === "toman" && !Number.isInteger(alert.target) ? 2 : undefined);
        results.push(await deliver(sub, tag, {
          tag, url: "/markets", title: locale === "fa" ? "یادآور قیمت" : "Price alert",
          body: locale === "fa" ? `${name} به قیمت تعیین‌شده ${price} رسید یا از آن عبور کرد.` : `${name} reached or crossed your target of ${price}.`,
        }));
      }
      if (results.includes("sent") && !results.includes("retry")) {
        const result = await prisma.priceAlert.updateMany({
          where: { id: alert.id, updatedAt: alert.updatedAt, triggeredAt: null }, data: { triggeredAt: now },
        });
        triggered += result.count;
      }
    }
  }
  return { delivered, triggered };
}
