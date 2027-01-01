"use client";

import { useState } from "react";
import Link from "next/link";
import { Bitcoin, BookOpen, ChevronDown, ChevronLeft, Coins, Gem, ShieldCheck } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { PageHeader } from "@/component/page-header";
import { useLoanCatalog } from "@/utils/use-loan-catalog";
import { useApp } from "@/component/providers";
import { formatGrouped } from "@/utils/format";
import {
  COLLATERAL_BRANDS, COLLATERAL_CATEGORIES, COLLATERAL_KEYS, collateralOffers,
  type CollateralCategory, type CollateralOffer,
} from "@/utils/collateral-loans";
import type { Locale } from "@/model/constants";

const icons = { gold: Coins, silver: Gem, crypto: Bitcoin };
const base = "/loans/collateral";

export function CollateralGuideHub() {
  const { locale } = useApp();
  const fa = locale === "fa";
  const catalog = useLoanCatalog();
  const keys = catalog.data?.collateralCategoryIds
    ? catalog.data.collateralCategoryIds.filter((id): id is CollateralCategory => COLLATERAL_KEYS.includes(id as CollateralCategory))
    : COLLATERAL_KEYS;
  const title = fa ? "راهنمای وام وثیقه‌ای" : "Collateral loan guide";
  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-ink">{title}</h1>
        <BackButton href="/loans" />
      </PageHeader>
      <nav aria-label={title} className="grid gap-3">
        {keys.map(category => {
          const Icon = icons[category];
          const count = (catalog.data?.collateralOffers?.filter(offer => offer.categories.includes(category)) ?? collateralOffers(category)).filter(offer => catalog.data?.collateralOfferIds?.includes(offer.id) ?? true).length;
          return <Link key={category} href={`${base}/${category}`}
            className="card flex min-h-16 w-full items-center gap-3 p-3 text-start text-ink focus-visible:outline-2 focus-visible:outline-accent">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bg text-ink">
              <Icon size={22} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 text-sm font-bold text-ink">{(catalog.data?.collateralCategories?.[category] ?? COLLATERAL_CATEGORIES[category])[locale]}</span>
            <span className="shrink-0 rounded-full bg-bg px-2.5 py-1 text-xs font-semibold text-ink">
              {formatGrouped(count, locale)} {fa ? "طرح" : count === 1 ? "plan" : "plans"}
            </span>
            <ChevronLeft size={17} aria-hidden="true" className={`shrink-0 text-muted ${fa ? "" : "rotate-180"}`} />
          </Link>;
        })}
      </nav>
    </main>
  );
}

function PlatformLogo({ id, locale }: { id: CollateralOffer["brand"]; locale: Locale }) {
  const brand = COLLATERAL_BRANDS[id];
  const [failed, setFailed] = useState(false);
  // Reuse bundled assets; keep a text fallback if an image fails offline.
  const src = "logo" in brand ? brand.logo : undefined;
  return <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white">
    {src && !failed ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" width={40} height={40} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-10 w-10 object-contain p-0.5" />
    ) : <span aria-hidden="true" className="text-lg font-bold text-[#454b43]">{brand.name[locale].slice(0, 1)}</span>}
  </span>;
}
const kinds = {
  cash: { fa: "نقدی", en: "Cash" },
  purchase: { fa: "اعتبار خرید", en: "Purchase credit" },
  crypto: { fa: "رمزارزی", en: "Crypto" },
  mixed: { fa: "نقدی / اعتبار", en: "Cash / credit" },
};
type Filter = "all" | CollateralOffer["kind"];
const evidenceText = {
  provider: { fa: "اطلاعیه یا راهنمای ارائه‌دهنده", en: "Provider announcement or help page" },
  report: { fa: "گزارش منتشرشده", en: "Published report" },
  document: { fa: "فایل ارسالی؛ تأیید مستقل نشده", en: "User document; not independently verified" },
};

function OfferCard({ offer, locale, expanded, toggle }: {
  offer: CollateralOffer; locale: Locale; expanded: boolean; toggle: () => void;
}) {
  const fa = locale === "fa";
  const brand = COLLATERAL_BRANDS[offer.brand];
  const unknown = fa ? "نامشخص" : "Unspecified";
  const details = [
    { label: fa ? "نوع وثیقه" : "Collateral", value: offer.collateral?.[locale] },
    { label: fa ? "نسبت وام به وثیقه" : "Collateral ratio", value: offer.ltv?.[locale] },
    { label: fa ? "کارمزد و هزینه عملیات" : "Fees and operation costs", value: offer.fees?.[locale] },
  ];
  return <article className="card rounded-3xl p-4 text-ink">
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <PlatformLogo key={offer.brand} id={offer.brand} locale={locale} />
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-ink">{brand.name[locale]}</h2>
          <p className="muted mt-0.5 truncate text-xs">{offer.name[locale]}</p>
        </div>
      </div>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold text-ink ${offer.kind === "cash" ? "bg-accent/20" : "bg-info/10"}`}>
        {kinds[offer.kind][locale]}
      </span>
    </div>
    <div className="mt-3 grid grid-cols-3 divide-x divide-x-reverse divide-line rounded-2xl bg-bg py-2.5 text-center">
      {[
        { label: fa ? "مبلغ اعلامی" : "Announced amount", value: offer.amount?.[locale], bold: true },
        { label: fa ? "سود اسمی" : "Nominal rate", value: offer.rate?.[locale], bold: true },
        { label: fa ? "بازپرداخت" : "Repayment", value: offer.term?.[locale], bold: false },
      ].map((metric) => <div key={metric.label} className="min-w-0 px-2">
        <p className="muted text-[10px]">{metric.label}</p>
        <p className={`mt-1 break-words text-xs leading-5 ${metric.value ? (metric.bold ? "font-bold text-ink" : "font-semibold text-ink") : "muted"}`}>{metric.value ?? unknown}</p>
      </div>)}
    </div>
    <div className="mt-3 flex flex-wrap gap-1.5">
      {offer.ltv ? <span className="rounded-lg bg-bg px-2.5 py-1 text-[11px] text-ink">{fa ? "نسبت وثیقه:" : "LTV:"} {offer.ltv[locale]}</span> : null}
      <span className={`rounded-lg bg-bg px-2.5 py-1 text-[11px] ${offer.evidence === "document" ? "text-warning" : "muted"}`}>
        {evidenceText[offer.evidence][locale]}
      </span>
    </div>
    <div className="mt-3">
      <button type="button" onClick={toggle} aria-expanded={expanded} aria-controls={`collateral-${offer.id}`}
        className="flex w-full items-center justify-between gap-3 rounded-xl bg-bg px-3 py-2.5 text-start">
        <span className="text-sm font-semibold text-ink">{fa ? "شرایط کامل" : "Details"}</span>
        <ChevronDown size={18} aria-hidden="true" className={`muted shrink-0 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div id={`collateral-${offer.id}`} className="overflow-hidden" inert={!expanded ? true : undefined}>
          <div className="space-y-2 px-1 pt-3 text-xs leading-6">
            <dl className="space-y-1.5">
              {details.map(detail => <div key={detail.label} className="flex items-start justify-between gap-3">
                <dt className="muted shrink-0">{detail.label}</dt>
                <dd className="min-w-0 text-end leading-5 text-ink">{detail.value ?? unknown}</dd>
              </div>)}
            </dl>
            <p className="border-t border-line pt-2 text-ink">{offer.notes[locale]}</p>
            {offer.source ? <a href={offer.source} target="_blank" rel="noopener noreferrer" className="muted inline-flex items-center gap-1 underline underline-offset-2">
              <BookOpen size={14} aria-hidden="true" />{fa ? "منبع شرایط اعلام‌شده" : "Published source"}
            </a> : null}
          </div>
        </div>
      </div>
    </div>
  </article>;
}

export function CollateralGuideCategory({ category }: { category: CollateralCategory }) {
  const { locale } = useApp();
  const fa = locale === "fa";
  const [filter, setFilter] = useState<Filter>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const catalog = useLoanCatalog();
  const allOffers = catalog.data?.collateralOffers?.filter(offer => offer.categories.includes(category)) ?? collateralOffers(category);
  const enabled = catalog.data?.collateralCategoryIds?.includes(category) ?? true;
  const offers = !enabled ? [] : catalog.data?.collateralOfferIds
    ? catalog.data.collateralOfferIds.flatMap(id => allOffers.find(offer => offer.id === id) ?? [])
    : allOffers;
  const filters: Filter[] = ["all", ...new Set(offers.map(offer => offer.kind))];
  const visible = filter === "all" ? offers : offers.filter(offer => offer.kind === filter);
  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between gap-3">
        <h1 className="min-w-0 text-xl font-bold text-ink">{(catalog.data?.collateralCategories?.[category] ?? COLLATERAL_CATEGORIES[category])[locale]}</h1>
        <BackButton href={base} />
      </PageHeader>
      <div className="mb-3 flex items-start gap-2 rounded-xl border border-line bg-card p-3 text-xs leading-5 text-muted">
        <ShieldCheck size={18} className="shrink-0 text-muted" aria-hidden="true" />
        <p>{fa ? "شرایط اعلام‌شده، تضمین دریافت وام نیست. هزینه نهایی و امکان فروش وثیقه را قبل از قرارداد بررسی کنید." : "Announced terms are not guaranteed. Check total cost and liquidation conditions before signing."}</p>
      </div>
      {filters.length > 2 ? <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {filters.map(kind => <button key={kind} aria-pressed={kind === filter} type="button"
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${filter === kind ? "accent-btn" : "border border-line bg-bg text-ink"}`}
          onClick={() => { setFilter(kind); setExpanded(null); }}>
          {kind === "all" ? fa ? "همه" : "All" : kinds[kind][locale]}
        </button>)}
      </div> : null}
      <section className="space-y-3">
        {visible.map(offer => <OfferCard key={offer.id} offer={offer} locale={locale} expanded={expanded === offer.id}
          toggle={() => setExpanded(current => current === offer.id ? null : offer.id)} />)}
      </section>
      <p className="mt-4 text-center text-[11px] text-muted">{fa ? "آخرین بررسی منابع: ۸ دی ۱۴۰۵" : "Sources reviewed: Dec 29, 2026"}</p>
    </main>
  );
}
