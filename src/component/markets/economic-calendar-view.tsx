"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { RefreshButton } from "@/component/action-icons";
import { EconomicCalendarIcon } from "@/component/markets/economic-calendar-icon";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import { Skeleton } from "@/component/skeleton";
import type { EconomicCalendarEvent, EconomicCalendarResponse, EconomicCalendarValue } from "@/model/economic-calendar";
import { api } from "@/utils/client";
import {
  actualTone,
  awaitingRelease,
  impactLevel,
  nextCalendarPollMs,
} from "@/utils/economic-calendar";
import { formatGrouped } from "@/utils/format";

const MONTHS_FA: Record<string, string> = {
  Jan: "ژانویه",
  Feb: "فوریه",
  Mar: "مارس",
  Apr: "آوریل",
  May: "مه",
  Jun: "ژوئن",
  Jul: "ژوئیه",
  Aug: "اوت",
  Sep: "سپتامبر",
  Oct: "اکتبر",
  Nov: "نوامبر",
  Dec: "دسامبر",
};

function faDigits(value: string) {
  return value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit);
}

function formatPeriod(period: string, fa: boolean) {
  if (!fa) return period;
  const week = period.match(/^w\/o ([A-Za-z]{3})\.? (\d{1,2}), (\d{4})$/);
  if (week) return `دوره گزارش: هفته منتهی به ${faDigits(week[2])} ${MONTHS_FA[week[1]] ?? week[1]} ${faDigits(week[3])}`;
  const day = period.match(/^([A-Za-z]{3})\.? (\d{1,2}), (\d{4})$/);
  if (day) return `دوره گزارش: ${faDigits(day[2])} ${MONTHS_FA[day[1]] ?? day[1]} ${faDigits(day[3])}`;
  const month = period.match(/^([A-Za-z]{3})\.? (\d{4})$/);
  if (month) return `دوره گزارش: ${MONTHS_FA[month[1]] ?? month[1]} ${faDigits(month[2])}`;
  const quarter = period.match(/^Q([1-4]) (\d{4})$/);
  if (quarter) return `دوره گزارش: سه‌ماهه ${faDigits(quarter[1])} ${faDigits(quarter[2])}`;
  return `دوره گزارش: ${period}`;
}

function formatValue(entry: EconomicCalendarValue | null, locale: "fa" | "en") {
  if (!entry) return "—";
  const digits = Math.abs(entry.value) >= 100 ? 1 : 2;
  const amount = formatGrouped(entry.value, locale, Number.isInteger(entry.value) ? 0 : digits);
  const scale = entry.scale ?? "";
  const unit = entry.unit === "%" ? "%" : "";
  return `${amount}${scale}${unit}`;
}

function groupByDay(events: EconomicCalendarEvent[], locale: "fa" | "en") {
  const groups: { key: string; label: string; events: EconomicCalendarEvent[] }[] = [];
  const dayFormat = new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    calendar: "gregory",
    timeZone: "Asia/Tehran",
  });
  const shamsiFormat = new Intl.DateTimeFormat("fa-IR", {
    day: "numeric",
    month: "long",
    timeZone: "Asia/Tehran",
  });
  for (const event of events) {
    const date = new Date(event.at);
    const key = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
    const current = groups.at(-1);
    const label = locale === "fa"
      ? `${dayFormat.format(date)} · ${shamsiFormat.format(date)}`
      : dayFormat.format(date);
    if (current?.key === key) current.events.push(event);
    else groups.push({ key, label, events: [event] });
  }
  return groups;
}

export function EconomicCalendarView() {
  const { locale, dict } = useApp();
  const fa = locale === "fa";
  const queryClient = useQueryClient();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 5_000);
    return () => window.clearInterval(timer);
  }, []);
  const query = useQuery({
    queryKey: ["economic-calendar"],
    queryFn: ({ signal }) => api<EconomicCalendarResponse>("/api/markets/calendar", { signal }),
    staleTime: 5 * 60_000,
    refetchInterval: (current) => nextCalendarPollMs(current.state.data?.events ?? [], Date.now()),
  });
  const live = (query.data?.events ?? []).some((event) => awaitingRelease(event, now));
  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    const pull = () => {
      void api<EconomicCalendarResponse>("/api/markets/calendar?fresh=1")
        .then((data) => {
          if (!cancelled) queryClient.setQueryData(["economic-calendar"], data);
        })
        .catch(() => undefined);
    };
    pull();
    const timer = window.setInterval(pull, 10_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [live, queryClient]);
  const monthLabel = query.data?.month
    ? new Intl.DateTimeFormat(fa ? "fa-IR" : "en-US", {
        month: "long",
        year: "numeric",
        calendar: "gregory",
        timeZone: "UTC",
      }).format(new Date(`${query.data.month}-01T00:00:00Z`))
    : null;
  const timeFormat = new Intl.DateTimeFormat(fa ? "fa-IR" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tehran",
  });
  const groups = groupByDay(query.data?.events ?? [], locale);

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/markets" aria-label={dict.back} className="card flex h-11 w-11 shrink-0 items-center justify-center">
            <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">{fa ? "شاخص‌های اقتصادی" : "Economic indicators"}</h1>
            {monthLabel ? <p className="muted text-xs">{monthLabel}</p> : null}
          </div>
        </div>
        <RefreshButton
          aria-label={dict.lastUpdate}
          disabled={query.isFetching}
          onClick={() => {
            void api<EconomicCalendarResponse>("/api/markets/calendar?fresh=1")
              .then((data) => queryClient.setQueryData(["economic-calendar"], data))
              .catch(() => query.refetch());
          }}
        />
      </PageHeader>
      <p className="muted mb-4 text-xs">
        {fa
          ? "شاخص‌های مهم اقتصاد آمریکا برای ماه میلادی جاری. ساعت‌ها به وقت تهران است."
          : "High-impact US releases for the current Gregorian month. Times are Tehran time."}
      </p>
      {query.isError ? (
        <p className="card p-4 text-center text-sm text-danger" role="status">{dict.error}</p>
      ) : null}
      {query.isPending ? (
        <div className="space-y-3" role="status" aria-label={dict.loading}>
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      ) : groups.length === 0 && !query.isError ? (
        <p className="card muted p-4 text-center text-sm">{fa ? "شاخص مهمی برای این ماه نیست" : "No major releases this month"}</p>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <section key={group.key} aria-label={group.label} className="space-y-3">
              <h2 className="text-sm font-bold">{group.label}</h2>
              {group.events.map((event) => {
                const pending = event.actual == null;
                const tone = actualTone(event.title, event.actual?.value, event.forecast?.value);
                const impact = impactLevel(event.importance);
                return (
                  <article key={event.id} className="card p-4">
                    <div className="flex items-start gap-3">
                      <EconomicCalendarIcon title={event.title} />
                      <div className="min-w-0 flex-1">
                        {fa ? (
                          <h3 className="flex min-w-0 items-baseline gap-0.5 text-[9px] leading-4">
                            <span className="shrink-0 font-semibold">{event.titleFa}</span>
                            <span className="muted min-w-0 font-medium" dir="ltr">{event.title}</span>
                          </h3>
                        ) : (
                          <h3 className="truncate text-[10px] font-semibold leading-4">{event.title}</h3>
                        )}
                        <div className="mt-1 flex min-w-0 items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-1.5">
                            {impact ? (
                              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                impact === "high" ? "bg-danger/15 text-danger" : "bg-warning/15 text-warning"
                              }`}>
                                {impact === "high"
                                  ? (fa ? "خیلی مهم" : "High")
                                  : (fa ? "مهم" : "Medium")}
                              </span>
                            ) : null}
                            {event.period ? <p className="muted truncate text-[10px]">{formatPeriod(event.period, fa)}</p> : null}
                          </div>
                          <p className="shrink-0 text-xs font-semibold tabular-nums">
                            {pending
                              ? `${fa ? "انتشار" : "Due"} ${timeFormat.format(new Date(event.at))}`
                              : timeFormat.format(new Date(event.at))}
                          </p>
                        </div>
                      </div>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="rounded-lg bg-bg px-2 py-2">
                        <dt className="muted">{fa ? "قبلی" : "Previous"}</dt>
                        <dd className="mt-1 font-semibold tabular-nums">{formatValue(event.previous, locale)}</dd>
                      </div>
                      <div className="rounded-lg bg-bg px-2 py-2">
                        <dt className="muted">{fa ? "پیش‌بینی" : "Forecast"}</dt>
                        <dd className="mt-1 font-semibold tabular-nums">{formatValue(event.forecast, locale)}</dd>
                      </div>
                      <div className="rounded-lg bg-bg px-2 py-2">
                        <dt className="muted">{fa ? "مقدار" : "Actual"}</dt>
                        <dd className={`mt-1 font-semibold tabular-nums ${
                          pending
                            ? "text-muted"
                            : tone === "better"
                              ? "text-income"
                              : tone === "worse"
                                ? "text-danger"
                                : ""
                        }`}>
                          {pending ? (fa ? "نیامده" : "Pending") : formatValue(event.actual, locale)}
                        </dd>
                      </div>
                    </dl>
                  </article>
                );
              })}
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
