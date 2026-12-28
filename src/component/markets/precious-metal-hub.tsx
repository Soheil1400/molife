"use client";

import { ChevronLeft, Search } from "lucide-react";
import Link from "next/link";
import { AppImage } from "@/component/app-image";
import type { Locale } from "@/model/constants";
import { PRECIOUS_METALS, type PreciousMetal } from "@/utils/market-pages";

export function PreciousMetalSearch({ locale, query, onSearch }: {
  locale: Locale; query: string; onSearch: (query: string) => void;
}) {
  const label = locale === "fa" ? "جست‌وجوی نماد" : "Search symbols";
  return (
    <label className="relative mb-4 block">
      <Search size={18} aria-hidden="true" className="muted pointer-events-none absolute start-3 top-1/2 -translate-y-1/2" />
      <input type="search" aria-label={label} placeholder={label} value={query} onChange={event => onSearch(event.target.value)}
        className="w-full rounded-2xl border border-line bg-card py-3 pe-3 ps-10 text-sm outline-none focus-visible:border-accent" />
    </label>
  );
}

export function PreciousMetalHub({ locale }: { locale: Locale }) {
  return (
    <nav aria-label={locale === "fa" ? "انتخاب بازار" : "Choose metal market"} className="mb-5 grid grid-cols-2 gap-3">
      {(Object.keys(PRECIOUS_METALS) as PreciousMetal[]).map(metal => {
        const item = PRECIOUS_METALS[metal];
        return (
          <Link key={metal} href={item.href} className="card flex min-w-0 items-center gap-2.5 px-3 py-4 text-start">
            <AppImage src={item.logo} size={36} className="h-9 w-9 shrink-0 rounded-full object-cover" />
            <span className="min-w-0 flex-1 text-base font-bold">{item[locale]}</span>
            <ChevronLeft size={16} aria-hidden="true" className="muted shrink-0 ltr:rotate-180" />
          </Link>
        );
      })}
    </nav>
  );
}
