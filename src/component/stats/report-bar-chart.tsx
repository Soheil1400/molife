"use client";

import { BANK_BALANCE_MASK } from "@/utils/bank-accounts";
import { formatGrouped, formatToman, toLocaleDigits } from "@/utils/format";
import type { ReportBucket } from "@/utils/report-range";
import type { Locale } from "@/model/constants";

export type ChartBucket = ReportBucket & { amount: number };
const HEIGHT = 180;
const ticks = 4;

function axisLabel(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
    notation: "compact", maximumFractionDigits: 1,
  }).format(value);
}

export function ReportBarChart({ buckets, locale, hidden, selectedId, onSelect }: {
  buckets: ChartBucket[]; locale: Locale; hidden: boolean;
  selectedId: string | null; onSelect: (id: string) => void;
}) {
  const largest = Math.max(0, ...buckets.map(bucket => bucket.amount));
  const magnitude = Math.pow(10, Math.floor(Math.log10(Math.max(largest / ticks, 1))));
  const step = Math.max(1, Math.ceil(largest / ticks / magnitude) * magnitude);
  const max = step * ticks;
  const fits = buckets.length <= 7;
  return <div data-testid="report-bars" dir="ltr" className="flex min-w-0 gap-2">
    <div dir={locale === "fa" ? "rtl" : "ltr"} className="relative shrink-0 text-right text-[10px] muted tabular-nums" style={{ height: HEIGHT }}>
      {Array.from({ length: ticks + 1 }, (_, i) => <span key={i} className="absolute right-0 whitespace-nowrap -translate-y-1/2"
        style={{ top: i * HEIGHT / ticks }} data-testid="report-axis-tick">{hidden ? BANK_BALANCE_MASK : axisLabel(max - i * step, locale)}</span>)}
      <span className="invisible">{hidden ? BANK_BALANCE_MASK : axisLabel(max, locale)}</span>
    </div>
    <div className={`min-w-0 flex-1 pt-0.5 pb-2 ${fits ? "" : "overflow-x-auto"}`}>
      <div data-testid="report-plot" className="relative grid w-full gap-1" style={{
        minWidth: fits ? 0 : buckets.length * 48,
        gridTemplateColumns: `repeat(${Math.max(1, buckets.length)}, minmax(0, 1fr))`,
      }}>
        <div className="pointer-events-none absolute inset-x-0 top-0" style={{ height: HEIGHT }} aria-hidden="true">
          {Array.from({ length: ticks + 1 }, (_, i) => <div key={i} className="absolute inset-x-0 border-t border-line" style={{ top: i * HEIGHT / ticks }} />)}
        </div>
        {buckets.map(bucket => {
          const active = bucket.id === selectedId;
          const value = hidden ? BANK_BALANCE_MASK : formatToman(bucket.amount, locale);
          const isDay = bucket.start.year === bucket.end.year && bucket.start.month === bucket.end.month && bucket.start.day === bucket.end.day;
          // Compact numeric labels keep all seven dates legible, including month boundaries.
          const label = fits && isDay && buckets.length > 5
            ? toLocaleDigits(`${bucket.start.month}/${bucket.start.day}`, locale)
            : bucket.label;
          return <button key={bucket.id} type="button" aria-pressed={active}
            aria-label={`${bucket.label}: ${value}`} onClick={() => onSelect(bucket.id)}
            className="relative flex min-w-0 flex-col items-center rounded-md focus-visible:outline-2 focus-visible:outline-accent">
            <span className="flex w-full items-end justify-center" style={{ height: HEIGHT }}>
              <span aria-hidden="true" className={`w-[72%] max-w-12 rounded-t-md bg-accent ${active ? "opacity-100" : "opacity-85"}`}
                style={{ height: bucket.amount > 0 ? Math.max(3, bucket.amount / max * HEIGHT) : 2 }} />
            </span>
            <span dir={fits && isDay && buckets.length > 5 ? "ltr" : locale === "fa" ? "rtl" : "ltr"} className={`mt-2 min-h-8 w-full break-words text-center text-[10px] leading-4 ${active ? "font-bold text-accent" : "muted"}`}>{label}</span>
          </button>;
        })}
      </div>
    </div>
    <span className="sr-only">{locale === "fa" ? "مقیاس" : "Scale"}: {hidden ? BANK_BALANCE_MASK : formatGrouped(max, locale)}</span>
  </div>;
}
