"use client";

import { AnimatedNumber } from "@/component/animated-number";
import { AppImage } from "@/component/app-image";
import { MarketDetailActions } from "@/component/markets/market-detail-actions";
import { MarketClosedBadge, MarketSessionInfo } from "@/component/markets/market-session-info";
import { DomesticGoldDetails } from "@/component/markets/domestic-gold-details";
import { SilverPlatformQuoteDetails, SilverStatusBadge } from "@/component/markets/silver-platform-quote";
import { QuoteConnectionStatus } from "@/component/markets/quote-row";
import { isDomesticGold } from "@/utils/gold-valuation";
import { IranTradingDetails } from "@/component/markets/iran-trading-details";
import { GoldFundDetails } from "@/component/markets/gold-fund-details";
import { MarketHistoryChart } from "@/component/markets/market-history-chart";
import { MarketDescription } from "@/component/markets/market-description";
import { ReturnsGrid } from "@/component/markets/returns-grid";
import { formatMarketPrice, formatPercent } from "@/utils/format";
import {
  catalogMap,
  marketDescriptionLines,
  marketKindBadge,
  marketLabelById,
} from "@/utils/market-catalog";
import { MarketKindBadge } from "@/component/markets/market-kind-badge";
import { onlineGoldPlatform } from "@/utils/online-gold-platforms";
import { onlineSilverPlatform } from "@/utils/online-silver-platforms";
import { quoteDigits } from "@/utils/market-watchlist";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";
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
  prices,
  onClose,
}: {
  visible: boolean;
  quote: MarketQuote | undefined;
  locale: Locale;
  dict: Dictionary;
  returnsState: MarketReturns | "loading" | undefined;
  catalogItems: MarketCatalogItem[];
  categories: MarketCategory[];
  prices?: ReadonlyMap<string, MarketQuote>;
  onClose: () => void;
}) {
  useLockAppScroll();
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
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-line" />
        {quote ? (
          <MarketDetailBody
            quote={quote}
            locale={locale}
            dict={dict}
            returnsState={returnsState}
            catalogItems={catalogItems}
            categories={categories}
            prices={prices}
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
  prices,
  hideBookmark = false,
}: {
  quote: MarketQuote;
  locale: Locale;
  dict: Dictionary;
  returnsState: MarketReturns | "loading" | undefined;
  catalogItems: MarketCatalogItem[];
  categories: MarketCategory[];
  prices?: ReadonlyMap<string, MarketQuote>;
  hideBookmark?: boolean;
}) {
  const items = catalogMap(catalogItems);
  const item = items[quote.id];
  const label = marketLabelById(items, quote.id, locale);
  const tomanDigits = quoteDigits(quote);
  const category = categories.find((entry) => entry.id === item?.category);
  const timestamp = quote.sourceUpdatedAt === undefined ? quote.updatedAt : quote.sourceUpdatedAt;
  const updatedTime = timestamp?.includes("T") && Number.isFinite(Date.parse(timestamp))
    ? new Date(timestamp).toLocaleTimeString(locale === "fa" ? "fa-IR" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "—";
  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <AppImage
          src={quote.logo}
          size={48}
          className="h-12 w-12 rounded-full bg-white object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 flex-wrap items-center gap-1.5 text-lg font-bold"><span className="min-w-0 truncate" title={label}>{label}</span><MarketKindBadge label={marketKindBadge(item, locale)} /><MarketClosedBadge id={quote.id} category={item?.category} locale={locale} /><SilverStatusBadge quote={quote} locale={locale} /></p>
          {category ? (
            <p className="muted text-sm">
              {locale === "fa" ? category.fa : category.en}
            </p>
          ) : null}
          {quote.stale ? (
            <QuoteConnectionStatus label={dict.stale} />
          ) : null}
        </div>
        <MarketDetailActions key={`actions-${quote.id}`} quote={quote} locale={locale} catalogItems={catalogItems} hideBookmark={hideBookmark} />
      </div>
      <div className="mb-4 rounded-xl bg-bg px-4 py-3">
        <p className="text-xl font-bold tabular-nums">
          {quote.stale && quote.price === 0 ? "—" : <AnimatedNumber
            value={quote.price}
            format={(value) =>
              formatMarketPrice(value, quote.unit, locale, tomanDigits)
            }
          />}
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
            {updatedTime}
          </p>
          <p className="rounded-lg bg-card px-3 py-2 text-right">
            <span className="muted">{dict.lowPrice}: </span>
            {quote.low != null
              ? formatMarketPrice(quote.low, quote.unit, locale, tomanDigits)
              : "—"}
          </p>
          <p className="rounded-lg bg-card px-3 py-2 text-right">
            <span className="muted">{dict.highPrice}: </span>
            {quote.high != null
              ? formatMarketPrice(quote.high, quote.unit, locale, tomanDigits)
              : "—"}
          </p>
        </div>
      </div>
      {item?.category === "onlineSilver" && <SilverPlatformQuoteDetails quote={quote} locale={locale} />}
      <MarketSessionInfo quote={quote} category={item?.category} locale={locale} />
      <IranTradingDetails quote={quote} category={item?.category} locale={locale} />
      {isDomesticGold(quote.id) || quote.id === "silver999" ? <DomesticGoldDetails quote={quote} locale={locale} prices={prices} /> : null}
      {item?.category === "goldFunds" || item?.category === "iranSilver" ? <GoldFundDetails id={quote.id} locale={locale} /> : null}
      {item?.category === "iranFixedIncome" ? <FixedIncomeYield locale={locale} returnsState={returnsState} /> : null}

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
        key={`history-${quote.id}`}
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
        key={`description-${quote.id}`}
        lines={marketDescriptionLines(item, locale)}
        title={dict.marketDescription}
        locale={locale}
        platform={onlineGoldPlatform(quote.id) ?? onlineSilverPlatform(quote.id)}
        fund={item?.category === "goldFunds" || item?.category === "iranFixedIncome" ? { id: quote.id, category: item.category } : undefined}
      />
    </>
  );
}

function FixedIncomeYield({
  locale,
  returnsState,
}: {
  locale: Locale;
  returnsState: MarketReturns | "loading" | undefined;
}) {
  const fa = locale === "fa";
  const month = returnsState && returnsState !== "loading" ? returnsState.month : null;
  const annual = month == null || !Number.isFinite(month)
    ? null
    : (Math.pow(1 + month / 100, 365 / 30) - 1) * 100;
  return (
    <section className="mb-4 rounded-xl bg-bg p-3" aria-label={fa ? "نرخ سود تقریبی" : "Approximate yield"}>
      <h3 className="mb-2 text-xs font-bold">{fa ? "نرخ سود تقریبی سالانه" : "Approximate annual yield"}</h3>
      {returnsState === "loading" ? (
        <p className="muted text-xs">{fa ? "در حال محاسبه…" : "Calculating…"}</p>
      ) : (
        <>
          <p className="text-sm font-bold tabular-nums">{annual == null ? "—" : formatPercent(annual, locale)}</p>
          <p className="muted mt-1 text-[10px]">
            {fa ? "برآورد از بازده یک‌ماهه اخیر؛ نرخ رسمی صندوق نیست." : "Estimated from the latest one-month return; this is not the fund’s official rate."}
          </p>
        </>
      )}
    </section>
  );
}
