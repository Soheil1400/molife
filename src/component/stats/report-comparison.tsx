"use client";

import { Equal, PiggyBank, Sparkles, TrendingDown, TrendingUp, CalendarDays, EyeOff } from "lucide-react";
import { BANK_BALANCE_MASK } from "@/utils/bank-accounts";
import { formatToman } from "@/utils/format";
import type { Locale } from "@/model/constants";

export function ReportComparison({ current, previous, mode, locale, hidden }: {
  current: number; previous: number; mode: "income" | "expense"; locale: Locale; hidden: boolean;
}) {
  const fa = locale === "fa";
  const delta = current - previous;
  const ratio = previous > 0 ? delta / previous : null;
  const unchanged = ratio !== null && Math.abs(ratio) < 0.00005;
  const saving = ratio !== null && !unchanged && mode === "expense" && delta < 0;
  const positive = saving || (ratio !== null && !unchanged && mode === "income" && delta > 0);
  const attention = ratio !== null && !unchanged && !positive;
  const Icon = hidden ? EyeOff : ratio === null ? CalendarDays : unchanged ? Equal : saving ? PiggyBank : positive ? Sparkles : mode === "expense" ? TrendingUp : TrendingDown;
  const tone = hidden || ratio === null || unchanged ? "neutral" : positive ? "positive" : "attention";
  const percent = ratio === null || unchanged || hidden ? null
    : new Intl.NumberFormat(fa ? "fa-IR" : "en-US", { style: "percent", maximumFractionDigits: 2 }).format(Math.abs(ratio));
  const amount = formatToman(Math.abs(delta), locale);

  let heading: string;
  let description: string;
  if (hidden) {
    heading = BANK_BALANCE_MASK;
    description = fa ? "مقایسه دوره‌ها" : "Period comparison";
  } else if (ratio === null) {
    heading = fa ? "شروع یک مقایسه تازه" : "A fresh start";
    description = fa ? "دوره قبل مبلغی برای مقایسه ثبت نشده." : "No amount recorded in the previous period.";
  } else if (unchanged) {
    heading = fa ? "همون روند قبلی!" : "Holding steady!";
    description = fa ? "تغییر محسوسی نسبت به دوره قبل نداری." : "No meaningful change from the previous period.";
  } else if (saving) {
    heading = fa ? "هزینه‌هات کمتر شده و بیشتر سیو کردی." : "You spent less and saved more.";
    description = fa ? `${amount} صرفه‌جویی در هزینه‌ها نسبت به دوره قبل` : `${amount} saved in expenses compared with the previous period`;
  } else if (mode === "income" && positive) {
    heading = fa ? "خبر خوب! درآمدت رشد کرده" : "Good news! Income is up";
    description = fa ? `${amount} افزایش درآمد نسبت به دوره قبل` : `${amount} more income than the previous period`;
  } else if (mode === "expense" && attention) {
    heading = fa ? "خرج‌ها بالا رفته؛ حواسمون باشه!" : "Expenses are up — keep an eye on them!";
    description = fa ? `${amount} افزایش هزینه نسبت به دوره قبل` : `${amount} more in expenses than the previous period`;
  } else {
    heading = fa ? "درآمد این بازه پایین‌تر بود" : "Income was lower this period";
    description = fa ? `${amount} کاهش درآمد نسبت به دوره قبل` : `${amount} less income than the previous period`;
  }

  const surface = tone === "positive" ? "border-income/20 bg-income/10"
    : tone === "attention" ? "border-warning/25 bg-warning/10" : "border-line bg-bg";
  const sticker = tone === "positive" ? "bg-accent text-accent-ink"
    : tone === "attention" ? "bg-warning/20 text-ink" : "bg-card text-muted";
  const badge = tone === "positive" ? "bg-accent text-accent-ink"
    : tone === "attention" ? "bg-warning/20 text-ink" : "bg-card text-muted";
  return <div data-testid="report-comparison" data-tone={tone} className={`mt-3 flex items-center gap-2.5 rounded-xl border p-2.5 ${surface}`}>
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${sticker}`} aria-hidden="true">
      <Icon size={22} strokeWidth={2} />
    </span>
    <div className="min-w-0 flex-1">
      <p className="text-[10px] font-bold leading-4">{heading}</p>
      <p className="mt-0.5 text-[11px] leading-5 muted">{description}</p>
    </div>
    {percent ? <span data-testid="report-comparison-percent" className={`shrink-0 rounded-lg px-2 py-1.5 text-xs font-bold tabular-nums ${badge}`} dir="ltr">
      {percent}
    </span> : null}
  </div>;
}
