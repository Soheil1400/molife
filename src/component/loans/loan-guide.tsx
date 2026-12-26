"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { BankIcon } from "@/component/bank-icon";
import { formatPlainNumber } from "@/utils/format";
import { LOAN_OFFER_META } from "@/utils/loan-offer-meta";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { LoanOfferKind, LoanOfferRecord } from "@/model/loan";

type FilterKey = "all" | LoanOfferKind;

export function LoanGuide({
  locale,
  dict,
  offers,
  bankLabel,
  onPick,
  hideHeader = false,
}: {
  locale: Locale;
  dict: Dictionary;
  offers: LoanOfferRecord[];
  bankLabel: (id: string) => string;
  onPick: (offer: LoanOfferRecord) => void;
  hideHeader?: boolean;
}) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const fa = locale === "fa";

  const filters: Array<{ key: FilterKey; label: string }> = [
    { key: "all", label: fa ? "همه" : "All" },
    { key: "qard", label: dict.qardLoan },
    { key: "murabaha", label: dict.murabahaLoan },
    { key: "choice", label: dict.choiceLoan },
  ];

  const visibleOffers = useMemo(() => {
    if (filter === "all") return offers;
    return offers.filter((offer) => offer.kind === filter);
  }, [offers, filter]);

  return (
    <section className="mb-4 space-y-3">
      {hideHeader ? (
        <p className="muted text-sm">{dict.loanGuideHint}</p>
      ) : (
        <div>
          <h2 className="font-semibold">{dict.loanGuideTitle}</h2>
          <p className="muted mt-1 text-sm">{dict.loanGuideHint}</p>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map((item) => {
          const active = filter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "accent-btn"
                  : "border border-line bg-bg text-ink"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {visibleOffers.map((offer) => {
          const meta = LOAN_OFFER_META[offer.id];
          const isPaused = meta?.status === "paused";
          const isExpanded = expandedId === offer.id;
          const kind =
            offer.kind === "qard"
              ? dict.qardLoan
              : offer.kind === "choice"
                ? dict.choiceLoan
                : dict.murabahaLoan;
          const rateLabel = offer.kind === "qard" ? dict.loanFee : dict.loanInterest;
          const rateText = meta
            ? fa
              ? meta.rateRangeFa
              : meta.rateRangeEn
            : `${formatPlainNumber(offer.rate, locale)}٪`;

          return (
            <article
              key={offer.id}
              className={`card rounded-3xl p-4 ${isPaused ? "opacity-85" : ""}`}
            >
              {/* هدر کارت */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <BankIcon bank={offer.bank} size={44} />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold">
                      {fa ? offer.titleFa : offer.titleEn}
                    </h3>
                    <p className="muted mt-0.5 truncate text-xs">
                      {bankLabel(offer.bank)} • {kind}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    isPaused
                      ? "bg-warning/20 text-ink"
                      : "bg-accent/20 text-ink"
                  }`}
                >
                  {isPaused
                    ? fa
                      ? meta?.statusNoteFa ?? "توقف افتتاح"
                      : meta?.statusNoteEn ?? "Paused"
                    : fa
                      ? "فعال"
                      : "Active"}
                </span>
              </div>

              {/* ۳ متریک کلیدی */}
              <div className="mt-3 grid grid-cols-3 divide-x divide-x-reverse divide-line rounded-2xl bg-bg py-2.5 text-center">
                <div className="px-2">
                  <p className="muted text-[10px]">
                    {fa ? "سقف (تومان)" : "Max (Toman)"}
                  </p>
                  <p className="mt-1 text-xs font-bold">
                    {meta
                      ? fa
                        ? meta.maxAmountLabelFa
                        : meta.maxAmountLabelEn
                      : "—"}
                  </p>
                </div>
                <div className="px-2">
                  <p className="muted text-[10px]">{rateLabel}</p>
                  <p className="mt-1 text-xs font-bold">{rateText}</p>
                </div>
                <div className="px-2">
                  <p className="muted text-[10px]">
                    {fa ? "بازپرداخت" : "Term"}
                  </p>
                  <p className="mt-1 text-xs font-semibold">
                    {meta
                      ? fa
                        ? meta.repaymentFa
                        : meta.repaymentEn
                      : "—"}
                  </p>
                </div>
              </div>

              {/* تگ‌های کوتاه */}
              {meta ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(fa ? meta.highlightsFa : meta.highlightsEn)
                    .slice(0, 3)
                    .map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-bg px-2.5 py-1 text-[11px]"
                      >
                        {tag}
                      </span>
                    ))}
                </div>
              ) : null}

              {/* جزئیات بازشو */}
              {isExpanded ? (
                <div className="mt-3 space-y-1.5 rounded-2xl border border-line bg-bg p-3 text-xs">
                  <p className="leading-5">{fa ? offer.noteFa : offer.noteEn}</p>
                  {meta ? (
                    <>
                      <p className="muted">
                        {fa ? "میانگین حساب: " : "Avg balance: "}
                        <span className="text-ink">
                          {fa ? meta.avgPeriodFa : meta.avgPeriodEn}
                        </span>
                      </p>
                      <p className="muted">
                        {fa ? "ضامن / اعتبارسنجی: " : "Guarantor: "}
                        <span className="text-ink">
                          {fa ? meta.guarantorFa : meta.guarantorEn}
                        </span>
                      </p>
                      <p className="muted">
                        {fa ? "کانال دریافت: " : "Channel: "}
                        <span className="text-ink">
                          {fa ? meta.channelFa : meta.channelEn}
                        </span>
                      </p>
                    </>
                  ) : null}
                </div>
              ) : null}

              {/* دکمه‌ها */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : offer.id)}
                  className="flex h-10 items-center justify-center gap-1 rounded-xl border border-line bg-bg text-xs font-semibold"
                >
                  {fa ? "شرایط کامل" : "Details"}
                  {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                <button
                  type="button"
                  onClick={() => onPick(offer)}
                  className="accent-btn h-10 rounded-xl text-xs font-semibold"
                >
                  {fa ? "محاسبه / ثبت وام" : "Calculate / Add"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <p className="muted pt-1 text-center text-[11px]">
        {fa ? "آخرین به‌روزرسانی شرایط: آذر ۱۴۰۵" : "Last updated: Dec 2026"}
      </p>
    </section>
  );
}
