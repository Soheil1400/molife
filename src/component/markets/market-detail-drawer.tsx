"use client";

import { AnimatedNumber } from "@/component/animated-number";
import { AppImage } from "@/component/app-image";
import { MarketHistoryChart } from "@/component/markets/market-history-chart";
import { MarketDescription } from "@/component/markets/market-description";
import { ReturnsGrid } from "@/component/markets/returns-grid";
import { formatMarketPrice, formatPercent } from "@/utils/format";
import {
  catalogMap,
  marketDescriptionLines,
  marketLabelById,
} from "@/utils/market-catalog";
import { quoteDigits } from "@/utils/market-watchlist";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type {
  MarketCatalogItem,
  MarketCategory,
  MarketQuote,
  MarketReturns,
} from "@/model/market";

export function MarketDetailDrawer({
  visible,
  quote,
  locale,
  dict,
  returnsState,
  catalogItems,
  categories,
  onClose,
}: {
  visible: boolean;
  quote: MarketQuote | undefined;
  locale: Locale;
  dict: Dictionary;
  returnsState: MarketReturns | "loading" | undefined;
  catalogItems: MarketCatalogItem[];
  categories: MarketCategory[];
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        onClick={onClose}
      />
      <div
        className={`relative max-h-[82dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-5 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        {quote ? (
          <MarketDetailBody
            quote={quote}
            locale={locale}
            dict={dict}
            returnsState={returnsState}
            catalogItems={catalogItems}
            categories={categories}
          />
        ) : null}
      </div>
    </div>
  );
}

export function MarketDetailBody({
  quote,
  locale,
  dict,
  returnsState,
  catalogItems,
  categories,
}: {
  quote: MarketQuote;
  locale: Locale;
  dict: Dictionary;
  returnsState: MarketReturns | "loading" | undefined;
  catalogItems: MarketCatalogItem[];
  categories: MarketCategory[];
}) {
  const items = catalogMap(catalogItems);
  const item = items[quote.id];
  const label = marketLabelById(items, quote.id, locale);
  const tomanDigits = quoteDigits(quote);
  const category = categories.find((entry) => entry.id === item?.category);
  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <AppImage
          src={quote.logo}
          size={48}
          className="h-12 w-12 rounded-full bg-white object-cover"
        />
        <div>
          <p className="text-lg font-bold">{label}</p>
          {category ? (
            <p className="muted text-sm">
              {locale === "fa" ? category.fa : category.en}
            </p>
          ) : null}
          {quote.stale ? (
            <p className="text-xs text-danger">{dict.stale}</p>
          ) : null}
        </div>
      </div>
      <div className="mb-4 rounded-xl bg-bg px-4 py-3">
        <p className="text-2xl font-bold">
          <AnimatedNumber
            value={quote.price}
            format={(value) =>
              formatMarketPrice(value, quote.unit, locale, tomanDigits)
            }
          />
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <p className="rounded-lg bg-card px-3 py-2">
            <span className="muted">{dict.change24h}: </span>
            {quote.changePercent != null ? (
              <span
                className={
                  quote.changePercent >= 0 ? "text-income" : "text-danger"
                }
              >
                {formatPercent(quote.changePercent, locale)}
              </span>
            ) : (
              "—"
            )}
          </p>
          <p className="rounded-lg bg-card px-3 py-2 text-end">
            <span className="muted">{dict.lastUpdate}: </span>
            {quote.sourceUpdatedAt === undefined
              ? new Date(quote.updatedAt).toLocaleTimeString(locale === "fa" ? "fa-IR" : "en-US")
              : quote.sourceUpdatedAt === null
                ? "—"
                : quote.sourceUpdatedAt.length === 10
                  ? new Date(quote.sourceUpdatedAt).toLocaleDateString(
                      locale === "fa" ? "fa-IR" : "en-US",
                      { timeZone: "UTC" },
                    )
                  : new Date(quote.sourceUpdatedAt).toLocaleString(locale === "fa" ? "fa-IR" : "en-US")}
          </p>
          <p className="rounded-lg bg-card px-3 py-2">
            <span className="muted">{dict.lowPrice}: </span>
            {quote.low != null
              ? formatMarketPrice(quote.low, quote.unit, locale, tomanDigits)
              : "—"}
          </p>
          <p className="rounded-lg bg-card px-3 py-2 text-end">
            <span className="muted">{dict.highPrice}: </span>
            {quote.high != null
              ? formatMarketPrice(quote.high, quote.unit, locale, tomanDigits)
              : "—"}
          </p>
        </div>
      </div>
      <p className="mb-2 text-sm font-semibold">{dict.marketReturns}</p>
      <ReturnsGrid
        locale={locale}
        monthLabel={dict.returnMonth}
        quarterLabel={dict.returnQuarter}
        halfLabel={dict.returnHalf}
        yearLabel={dict.returnYear}
        returnsState={returnsState}
      />
      <MarketHistoryChart
        key={quote.id}
        returnsState={returnsState}
        locale={locale}
        unit={quote.unit}
        tomanDigits={tomanDigits}
        labels={{
          month: dict.returnMonth,
          quarter: dict.returnQuarter,
          half: dict.returnHalf,
          year: dict.returnYear,
        }}
      />
      <MarketDescription
        key={quote.id}
        lines={marketDescriptionLines(item, locale)}
        title={dict.marketDescription}
      />
    </>
  );
}
