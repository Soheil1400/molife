"use client";

import { Search } from "lucide-react";
import { Skeleton } from "@/component/skeleton";
import type { Locale } from "@/model/constants";
import type { IranIndex } from "@/model/iran-equities";
import { formatMarketPrice, formatPercent, toLocaleDigits } from "@/utils/format";

export function IranMarketOverview({
  locale,
  index,
  loading,
  unavailable,
  query,
  onSearch,
}: {
  locale: Locale;
  index?: IranIndex;
  loading: boolean;
  unavailable: boolean;
  query: string;
  onSearch: (query: string) => void;
}) {
  const fa = locale === "fa";
  const title = fa ? "شاخص کل بورس تهران" : "Tehran Stock Exchange Index";
  const search = fa ? "جست‌وجوی نماد، شرکت یا گروه" : "Search by symbol, company or industry";
  const change = index?.changePercent;
  const changeTone = change == null || change === 0 ? "muted" : change > 0 ? "text-income" : "text-danger";

  return (
    <>
      <section aria-label={title} aria-busy={loading} className="card mb-4 p-4">
        <h2 className="text-sm font-bold">{title}</h2>
        {index ? (
          <>
            <p className="mt-2 text-xl font-bold tabular-nums">
              {formatMarketPrice(index.value, "point", locale)}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              {change != null ? <span className={`font-semibold ${changeTone}`}>{formatPercent(change, locale)}</span> : null}
              {index.date ? (
                <span className="muted" dir="ltr">
                  {toLocaleDigits(index.date, locale)}
                </span>
              ) : null}
            </div>
          </>
        ) : loading ? (
          <Skeleton className="mt-2 h-6 w-40" />
        ) : null}
        {unavailable ? (
          <p className="muted mt-2 text-xs" role="status">
            {fa ? "به‌روزرسانی شاخص در دسترس نیست." : "The latest index update is unavailable."}
          </p>
        ) : null}
      </section>
      <label className="relative mb-4 block">
        <Search size={18} aria-hidden="true" className="muted pointer-events-none absolute start-3 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          aria-label={search}
          placeholder={search}
          value={query}
          onChange={(event) => onSearch(event.target.value)}
          className="w-full rounded-2xl border border-line bg-card py-3 pe-3 ps-10 text-sm outline-none focus-visible:border-accent"
        />
      </label>
    </>
  );
}
