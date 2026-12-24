"use client";

import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/component/skeleton";
import type { Locale } from "@/model/constants";
import {
  MARKET_SENTIMENT_INTERVAL_MS,
  MARKET_SENTIMENT_SOURCE,
  type MarketSentiment,
} from "@/model/market-sentiment";
import { api } from "@/utils/client";
import { formatQuantity } from "@/utils/format";

const zones = {
  fear: { fa: "ترس", en: "Fear", color: "text-danger" },
  neutral: { fa: "خنثی", en: "Neutral", color: "text-warning" },
  greed: { fa: "طمع", en: "Greed", color: "text-income" },
};

export function CryptoSentimentCard({ locale }: { locale: Locale }) {
  const title = locale === "fa" ? "شاخص ترس و طمع کریپتو" : "Crypto Fear & Greed Index";
  const { data, isPending, isError } = useQuery({
    queryKey: ["crypto-sentiment"],
    queryFn: ({ signal }) => api<MarketSentiment>("/api/markets/sentiment", { signal }),
    staleTime: MARKET_SENTIMENT_INTERVAL_MS,
    refetchInterval: MARKET_SENTIMENT_INTERVAL_MS,
  });
  const date = data ? new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(data.observedAt)) : null;

  return (
    <section aria-label={title} aria-busy={isPending} className="card mb-4 p-4">
      <h2 className="text-sm font-bold">{title}</h2>
      {data ? (
        <SentimentGauge score={data.score} locale={locale} />
      ) : isPending ? (
        <Skeleton className="mx-auto my-4 h-28 w-full max-w-52 rounded-t-full" />
      ) : null}
      {isError ? (
        <p role="status" className="muted mt-2 text-center text-xs">
          {locale === "fa" ? "به‌روزرسانی شاخص در دسترس نیست." : "The latest index update is unavailable."}
        </p>
      ) : null}
      <div className="muted mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <a className="underline underline-offset-2" href={MARKET_SENTIMENT_SOURCE} target="_blank" rel="noreferrer">CFGI</a>
        {date ? <time dateTime={data?.observedAt}>{date}</time> : null}
      </div>
    </section>
  );
}

function SentimentGauge({ score, locale }: { score: number; locale: Locale }) {
  const zone = score < 40 ? zones.fear : score < 60 ? zones.neutral : zones.greed;
  const angle = score / 100 * Math.PI;
  const formatted = formatQuantity(score, locale);
  const label = locale === "fa" ? `${formatted} از ۱۰۰، ${zone.fa}` : `${formatted} out of 100, ${zone.en}`;

  return (
    <div role="meter" aria-label={locale === "fa" ? "امتیاز احساسات بازار" : "Market sentiment score"}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} aria-valuetext={label}
      className="mx-auto mt-4 w-full max-w-52 text-center">
      <div className="relative aspect-[2/1]">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: "conic-gradient(from 270deg at 50% 100%, #dc465b 0deg 71deg, transparent 71deg 73deg, #ed8a24 73deg 107deg, transparent 107deg 109deg, #12a274 109deg 180deg, transparent 180deg)",
            maskImage: "radial-gradient(ellipse 50% 100% at 50% 100%, transparent 80%, black 81% 99%, transparent 100%)",
          }}
        />
        <span
          aria-hidden="true"
          className={`absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-current ring-1 ring-current ${zone.color}`}
          style={{ left: `${50 - 45 * Math.cos(angle)}%`, top: `${100 - 90 * Math.sin(angle)}%` }}
        />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-1 text-3xl font-bold tabular-nums">{formatted}</span>
      </div>
      <p aria-hidden="true" className={`mt-2 text-sm font-bold ${zone.color}`}>{zone[locale]}</p>
    </div>
  );
}
