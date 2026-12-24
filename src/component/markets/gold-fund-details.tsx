"use client";

import { useQuery } from "@tanstack/react-query";
import type { Locale } from "@/model/constants";
import type { GoldFundMetrics } from "@/model/gold-fund-metrics";
import { api } from "@/utils/client";
import { formatPercent, formatToman, toLocaleDigits } from "@/utils/format";

export function GoldFundDetails({ id, locale }: { id: string; locale: Locale }) {
  const fa = locale === "fa";
  const { data, isPending } = useQuery({
    queryKey: ["gold-fund-metrics", id],
    queryFn: ({ signal }) => api<GoldFundMetrics>(`/api/markets/gold-fund?id=${encodeURIComponent(id)}`, { signal }),
    staleTime: 60_000,
  });
  const title = fa ? "ارزش‌گذاری صندوق" : "Fund valuation";
  const premium = data?.premium;
  const dollar = data?.impliedDollar;
  const tone = premium && premium.percent !== 0
    ? premium.percent > 0 ? "text-danger" : "text-income"
    : "text-ink";

  return (
    <section aria-label={title} aria-busy={isPending} className="mb-4 rounded-xl bg-bg p-3">
      <h3 className="mb-2 text-sm font-bold">{title}</h3>
      {isPending ? (
        <p role="status" className="muted text-xs">{fa ? "در حال دریافت دادهٔ صندوق…" : "Loading fund data…"}</p>
      ) : (
        <>
          <dl className={`grid gap-2 text-xs ${dollar ? "grid-cols-2" : ""}`}>
            <div className="rounded-lg bg-card p-2.5">
              <dt className="muted">{fa ? "حباب معاملاتی نسبت به NAV" : "Trading premium to NAV"}</dt>
              <dd className={`mt-1 font-bold tabular-nums ${tone}`}>
                {premium ? formatPercent(premium.percent, locale) : (fa ? "داده‌ای در دسترس نیست" : "Unavailable")}
                {premium ? (
                  <time dateTime={premium.date} className="muted mt-1 block font-normal" dir="ltr">
                    {fa ? toLocaleDigits(premium.jalaliDate ?? premium.date, locale) : premium.date}
                  </time>
                ) : null}
              </dd>
            </div>
            {dollar ? (
              <div className="rounded-lg bg-card p-2.5">
                <dt className="muted">
                  {dollar.scope === "group"
                    ? fa ? "دلار محاسباتی گروه صندوق‌های طلا" : "Implied dollar rate · Gold funds"
                    : fa ? "دلار محاسباتی صندوق" : "Fund implied dollar rate"}
                </dt>
                <dd className="mt-1 font-bold tabular-nums">{formatToman(dollar.toman, locale)}</dd>
              </div>
            ) : null}
          </dl>
          <div className="muted mt-2 flex flex-wrap gap-3 text-xs">
            {premium?.source === "shakhesban" ? (
              <a href="https://www.shakhesban.com/markets/fund" target="_blank" rel="noreferrer" className="underline underline-offset-2">
                {fa ? "حباب از تابلو شاخص‌بان" : "Premium from Shakhesban"}
              </a>
            ) : null}
            {premium?.source === "fundbase" || dollar ? (
              <a href="https://app.fundbase.ir/gold-currency" target="_blank" rel="noreferrer" className="underline underline-offset-2">
                {fa ? "دادهٔ فاندبیس" : "Data from Fundbase"}
              </a>
            ) : null}
          </div>
        </>
      )}
    </section>
  );
}
