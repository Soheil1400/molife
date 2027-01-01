"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { AppImage } from "@/component/app-image";
import type { Locale } from "@/model/constants";
import type { MarketCatalogItem, MarketCatalogResponse } from "@/model/market";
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

export function PreciousMetalHub({ locale, items, policy }: { locale: Locale; items?: readonly MarketCatalogItem[]; policy?: MarketCatalogResponse }) {
  const fa = locale === "fa";
  return (
    <nav aria-label={fa ? "انتخاب بازار" : "Choose metal market"} className="mb-5 grid grid-cols-1 gap-3">
      {(Object.keys(PRECIOUS_METALS) as PreciousMetal[]).map(metal => {
        const item = PRECIOUS_METALS[metal];
        const sections = preciousMetalSections(items ?? [], locale, metal, "", policy);
        if (policy?.inactiveCategories?.length && sections.length === 0) return null;
        const count = items ? new Set(sections.flatMap(section => section.items.map(symbol => symbol.id))).size : null;
        // Blend the metal tint with the active Molife theme, only on the two hub cards.
        const tint = metal === "gold" ? "#d4a638" : "#b3c0d0";
        const badgeStyle = {
          backgroundColor: `color-mix(in srgb, var(--bg-elevated) 78%, ${tint})`,
          color: `color-mix(in srgb, var(--text) 75%, ${tint})`,
        };
        return (
          <Link key={metal} href={item.href} aria-label={item[locale]}
            aria-describedby={`metal-${metal}-categories metal-${metal}-count`}
            className="card flex w-full min-w-0 items-center gap-3 px-3 py-3 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            style={{
              backgroundColor: `color-mix(in srgb, var(--bg-elevated) 92%, ${tint})`,
              borderColor: `color-mix(in srgb, var(--line) 75%, ${tint})`,
            }}>
            <AppImage src={item.logo} size={36} className="h-9 w-9 shrink-0 rounded-full object-cover" />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="flex min-w-0 items-center justify-between gap-2">
                <span className="shrink-0 text-base font-bold">{item[locale]}</span>
                <span id={`metal-${metal}-count`} className="shrink-0 whitespace-nowrap rounded-full bg-bg px-2.5 py-1 text-xs font-semibold tabular-nums text-ink" style={badgeStyle}>
                  {count === null ? "—" : formatGrouped(count, locale)} {fa ? "نماد" : count === 1 ? "symbol" : "symbols"}
                </span>
              </span>
              <span id={`metal-${metal}-categories`} className="flex min-w-0 flex-wrap items-center gap-1.5">
                {sections.map(section => (
                  <span key={section.id} className="whitespace-nowrap rounded-full bg-bg px-2 py-0.5 text-[10px] font-medium leading-4 text-ink" style={badgeStyle}>
                    {section.title}
                  </span>
                ))}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
