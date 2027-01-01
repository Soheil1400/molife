import { type ReactNode, useState } from "react";
import { ChevronDown } from "lucide-react";
import { MarketQuoteCard } from "@/component/markets/quote-row";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { MarketCatalogItem, MarketQuote } from "@/model/market";
import { marketKindBadge, marketLabel } from "@/utils/market-catalog";
import type { MarketPage } from "@/utils/market-pages";
import type { MarketRange } from "@/utils/market-history";
import { rankMarketItems, type MarketRankingRow } from "@/utils/market-ranking";
import type { MarketSection } from "./market-category-sections";

export function MarketCategoryList({
  sections, title, needle, range, rangeLabels, rankingReady, rankedReturns,
  quoteFor, loadingQuoteFor, locale, dict, market, onOpen,
}: {
  sections: MarketSection[];
  title: string;
  needle: string;
  range: MarketRange | null;
  rangeLabels: Record<MarketRange, string>;
  rankingReady: boolean;
  rankedReturns: ReadonlyMap<string, MarketRankingRow>;
  quoteFor: (item: MarketCatalogItem) => MarketQuote | undefined;
  loadingQuoteFor: (item: MarketCatalogItem, quote: MarketQuote | undefined) => boolean;
  locale: Locale;
  dict: Dictionary;
  market: MarketPage;
  onOpen: (id: string) => void;
}) {
  const fa = locale === "fa";
  return (
    <>
      {sections.map((section, index) => (
        <MarketGroup
          key={section.id}
          title={section.title}
          label={section.title ?? title}
          expandable={section.marketCap !== undefined && !needle}
          initiallyOpen={index === 0}
        >
          {() => section.items.length === 0 ? (
            <p className="card muted p-4 text-center text-sm">{fa ? "آیتمی پیدا نشد" : "No markets found"}</p>
          ) : (range && rankingReady
            ? rankMarketItems(section.items, rankedReturns, range)
            : section.items).map((item) => {
            const quote = quoteFor(item);
            const label = marketLabel(item, locale);
            const loadingQuote = loadingQuoteFor(item, quote);
            return (
              <MarketQuoteCard
                key={item.id}
                marketId={item.id}
                quote={quote}
                logo={item.logo}
                loading={loadingQuote}
                locale={locale}
                label={label}
                marketCategory={item.category}
                kindBadge={marketKindBadge(item, locale)}
                recommended={market === "gold" && (item.id === "wallgold" || item.id === "gf_ayar")}
                staleLabel={dict.stale}
                lowLabel={dict.lowPrice}
                highLabel={dict.highPrice}
                onOpen={() => onOpen(item.id)}
                periodReturn={range && rankingReady ? {
                  label: `${fa ? "بازده" : "Return"} · ${rangeLabels[range]}`,
                  value: rankedReturns.get(item.id)?.[range] ?? null,
                } : undefined}
              />
            );
          })}
        </MarketGroup>
      ))}
    </>
  );
}

function MarketGroup({
  title,
  label,
  expandable,
  initiallyOpen,
  children,
}: {
  title: string | null;
  label: string;
  expandable: boolean;
  initiallyOpen: boolean;
  children: () => ReactNode;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <section aria-label={label} className="space-y-3">
      {expandable ? (
        <h2>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="card flex w-full items-center justify-between gap-3 p-4 text-start text-base font-bold"
          >
            {title}
            <ChevronDown size={18} aria-hidden="true" className={open ? "rotate-180" : ""} />
          </button>
        </h2>
      ) : title ? <h2 className="text-base font-bold">{title}</h2> : null}
      {!expandable || open ? children() : null}
    </section>
  );
}
