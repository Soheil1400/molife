"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { AppImage } from "@/component/app-image";
import type { Locale } from "@/model/constants";
import type { MarketCatalogItem } from "@/model/market";
import { formatGrouped } from "@/utils/format";
import { PRECIOUS_METALS, preciousMetalSections, type PreciousMetal } from "@/utils/market-pages";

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

export function PreciousMetalHub({ locale, items }: { locale: Locale; items?: readonly MarketCatalogItem[] }) {
  const fa = locale === "fa";
  return (
    <nav aria-label={fa ? "انتخاب بازار" : "Choose metal market"} className="mb-5 grid grid-cols-1 gap-3">
      {(Object.keys(PRECIOUS_METALS) as PreciousMetal[]).map(metal => {
        const item = PRECIOUS_METALS[metal];
        const sections = preciousMetalSections(items ?? [], locale, metal);
        const count = items ? new Set(sections.flatMap(section => section.items.map(symbol => symbol.id))).size : null;
        return (
          <Link key={metal} href={item.href} aria-label={item[locale]}
            aria-describedby={`metal-${metal}-categories metal-${metal}-count`}
            className="card flex w-full min-w-0 items-center gap-3 px-3 py-4 text-start">
            <AppImage src={item.logo} size={36} className="h-9 w-9 shrink-0 rounded-full object-cover" />
            <span className="flex min-w-0 flex-1 items-center gap-2">
              <span className="shrink-0 text-base font-bold">{item[locale]}</span>
              <span id={`metal-${metal}-categories`} className="min-w-0 text-[11px] leading-5 text-muted">
                {sections.map(section => section.title).join(" · ")}
              </span>
            </span>
            <span id={`metal-${metal}-count`} className="shrink-0 whitespace-nowrap rounded-full bg-bg px-2.5 py-1 text-xs font-semibold tabular-nums text-muted">
              {count === null ? "—" : formatGrouped(count, locale)} {fa ? "نماد" : count === 1 ? "symbol" : "symbols"}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
