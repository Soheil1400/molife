"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, ChevronLeft, ChevronRight, CircleAlert, Search } from "lucide-react";
import { MarketClosedBadge } from "@/component/markets/market-session-info";
import { MarketKindBadge } from "@/component/markets/market-kind-badge";
import { AppImage } from "@/component/app-image";
import { BackButton } from "@/component/back-button";
import { MarketCategoryIcon } from "@/component/markets/market-category-icon";
import { MarketDetailBody } from "@/component/markets/market-detail-drawer";
import { Skeleton } from "@/component/skeleton";
import {
  catalogMap,
  marketItemMatches,
  marketKindBadge,
  marketLabel,
  normalizeMarketSearch,
} from "@/utils/market-catalog";
import { marketReturnsQuery, marketsQuery } from "@/utils/queries";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type {
  MarketCatalogItem,
  MarketCategory,
  MarketCategoryId,
  MarketReturns,
} from "@/model/market";

export function MarketAddDrawer({
  visible,
  locale,
  dict,
  watchlist,
  openCategory,
  catalogItems,
  categories,
  onClose,
  onToggleCategory,
  onAdd,
}: {
  visible: boolean;
  locale: Locale;
  dict: Dictionary;
  watchlist: string[];
  openCategory: MarketCategoryId | null;
  catalogItems: MarketCatalogItem[];
  categories: MarketCategory[];
  onClose: () => void;
  onToggleCategory: (id: MarketCategoryId) => void;
  onAdd: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [trackHeight, setTrackHeight] = useState<number>();
  useLockAppScroll();
  const searching = normalizeMarketSearch(query).length > 0;
  const itemsById = useMemo(() => catalogMap(catalogItems), [catalogItems]);
  const category = categories.find((item) => item.id === openCategory) ?? null;
  const previewItem = previewId ? itemsById[previewId] : null;
  const previewAdded = previewId ? watchlist.includes(previewId) : false;
  const showBack = Boolean(openCategory) || Boolean(previewId);
  const slideCount = searching ? 2 : 3;
  const slideIndex = previewId ? (searching ? 1 : 2) : openCategory && !searching ? 1 : 0;

  const categoryItems = useMemo(() => {
    if (!openCategory) return [];
    return catalogItems.filter((item) => item.category === openCategory);
  }, [catalogItems, openCategory]);

  const visibleCategories = useMemo(() => {
    if (!searching) return categories;
    return categories.filter((item) =>
      normalizeMarketSearch(locale === "fa" ? item.fa : item.en).includes(
        normalizeMarketSearch(query),
      ),
    );
  }, [categories, locale, query, searching]);

  const searchItems = useMemo(() => {
    if (!searching) return [];
    const source = openCategory
      ? catalogItems.filter((item) => item.category === openCategory)
      : catalogItems;
    return source.filter((item) => marketItemMatches(item, query, locale));
  }, [catalogItems, locale, openCategory, query, searching]);

  const previewQuoteQuery = useQuery({
    ...marketsQuery(previewId ? [previewId] : []),
    enabled: Boolean(previewId),
  });
  const previewReturnsQuery = useQuery({
    ...marketReturnsQuery(previewId ?? ""),
    enabled: Boolean(previewId),
  });
  const previewQuote = previewQuoteQuery.data?.quotes.find((item) => item.id === previewId);
  const previewReturns: MarketReturns | "loading" | undefined = !previewId
    ? undefined
    : previewReturnsQuery.isPending
      ? "loading"
      : (previewReturnsQuery.data ?? {
          id: previewId,
          month: null,
          quarter: null,
          half: null,
          year: null,
        });

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const pane = track.children[slideIndex] as HTMLElement | undefined;
    if (!pane) return;

    const update = () => {
      const max = window.innerHeight * 0.56;
      setTrackHeight(Math.min(pane.scrollHeight, max));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(pane);
    return () => observer.disconnect();
  }, [
    slideIndex,
    previewId,
    previewQuote,
    previewReturns,
    searching,
    openCategory,
    categoryItems.length,
    searchItems.length,
    visible,
  ]);

  const Chevron = locale === "fa" ? ChevronLeft : ChevronRight;
  const title = previewItem
    ? marketLabel(previewItem, locale)
    : showBack && category
      ? locale === "fa"
        ? category.fa
        : category.en
      : dict.addMarketItem;

  function goBack() {
    if (previewId) {
      setPreviewId(null);
      return;
    }
    setQuery("");
    if (openCategory) onToggleCategory(openCategory);
  }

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
        className={`relative max-h-[82dvh] w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-5 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4 flex items-center gap-3">
          {showBack ? <BackButton onClick={goBack} /> : null}
          <p className="min-w-0 flex-1 truncate text-lg font-bold">{title}</p>
          {previewId ? (
            <SaveMarketButton added={previewAdded} locale={locale} onClick={() => onAdd(previewId)} large />
          ) : null}
        </div>
        {previewId ? null : (
          <label className="relative mb-4 block">
            <Search
              size={18}
              className="muted pointer-events-none absolute start-3 top-1/2 -translate-y-1/2"
            />
            <input
              className="w-full rounded-2xl border border-line bg-bg py-3 pe-4 ps-10 outline-none"
              value={query}
              placeholder={dict.searchMarkets}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        )}
        <div
          className="overflow-hidden transition-[height] duration-300 ease-out"
          style={{ height: trackHeight, maxHeight: "56dvh" }}
        >
          <div
            ref={trackRef}
            className="flex items-start transition-transform duration-300 ease-out"
            style={{
              width: `${slideCount * 100}%`,
              transform: slideTransform(slideIndex, slideCount, locale),
            }}
          >
            {searching ? (
              <div
                className="max-h-[56dvh] space-y-1 overflow-y-auto pb-2"
                style={{ width: `${100 / slideCount}%` }}
              >
                {visibleCategories.length === 0 && searchItems.length === 0 ? (
                  <p className="muted px-2 py-6 text-center text-sm">{dict.noMarketResults}</p>
                ) : null}
                {!openCategory
                  ? visibleCategories.map((item) => (
                      <MarketCategoryRow
                        key={item.id}
                        category={item.id}
                        label={locale === "fa" ? item.fa : item.en}
                        Chevron={Chevron}
                        onClick={() => {
                          setQuery("");
                          onToggleCategory(item.id);
                        }}
                      />
                    ))
                  : null}
                {searchItems.map((item) => (
                  <MarketPickRow
                    key={item.id}
                    item={item}
                    locale={locale}
                    dict={dict}
                    added={watchlist.includes(item.id)}
                    onAdd={onAdd}
                    onInfo={setPreviewId}
                  />
                ))}
              </div>
            ) : (
              <>
                <div
                  className="max-h-[56dvh] space-y-2 overflow-y-auto pb-2 pe-1"
                  style={{ width: `${100 / slideCount}%` }}
                >
                  {categories.map((item) => (
                    <MarketCategoryRow
                      key={item.id}
                      category={item.id}
                      label={locale === "fa" ? item.fa : item.en}
                      Chevron={Chevron}
                      onClick={() => onToggleCategory(item.id)}
                    />
                  ))}
                </div>
                <div
                  className="max-h-[56dvh] space-y-1 overflow-y-auto pb-2 ps-1"
                  style={{ width: `${100 / slideCount}%` }}
                >
                  {categoryItems.map((item) => (
                    <MarketPickRow
                      key={item.id}
                      item={item}
                      locale={locale}
                      dict={dict}
                      added={watchlist.includes(item.id)}
                      onAdd={onAdd}
                      onInfo={setPreviewId}
                    />
                  ))}
                </div>
              </>
            )}
            <div
              className="max-h-[56dvh] overflow-y-auto pb-1"
              style={{ width: `${100 / slideCount}%` }}
            >
              {previewQuote ? (
                <MarketDetailBody
                  quote={previewQuote}
                  locale={locale}
                  dict={dict}
                  returnsState={previewReturns}
                  catalogItems={catalogItems}
                  categories={categories}
                  hideBookmark
                />
              ) : previewQuoteQuery.isError ? (
                <p className="muted px-2 py-6 text-center text-sm">{dict.error}</p>
              ) : previewId ? (
                <div className="space-y-3 px-1">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-28 w-full rounded-xl" />
                  <Skeleton className="h-16 w-full rounded-xl" />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function slideTransform(index: number, count: number, locale: Locale) {
  if (index === 0) return "translateX(0)";
  const pct = (index * 100) / count;
  return locale === "fa" ? `translateX(${pct}%)` : `translateX(-${pct}%)`;
}

function MarketCategoryRow({
  category,
  label,
  Chevron,
  onClick,
}: {
  category: MarketCategoryId;
  label: string;
  Chevron: typeof ChevronLeft;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-between rounded-[14px] border border-line px-3 py-2.5 text-start font-semibold"
      onClick={onClick}
    >
      <span className="flex items-center gap-3">
        <MarketCategoryIcon category={category} />
        <span>{label}</span>
      </span>
      <Chevron size={18} className="muted" />
    </button>
  );
}

function MarketPickRow({
  item,
  locale,
  dict,
  added,
  onAdd,
  onInfo,
}: {
  item: MarketCatalogItem;
  locale: Locale;
  dict: Dictionary;
  added: boolean;
  onAdd: (id: string) => void;
  onInfo: (id: string) => void;
}) {
  return (
    <div className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-start">
      <span className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          className="muted flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-bg"
          aria-label={dict.marketInfo}
          onClick={() => onInfo(item.id)}
        >
          <CircleAlert size={16} />
        </button>
        <AppImage
          src={item.logo}
          size={36}
          className="h-9 w-9 shrink-0 rounded-full bg-white object-cover"
        />
        <span className="truncate text-sm font-medium" title={marketLabel(item, locale)}>{marketLabel(item, locale)}</span>
        <MarketKindBadge label={marketKindBadge(item, locale)} />
        <MarketClosedBadge id={item.id} category={item.category} locale={locale} />
      </span>
      <span className="flex shrink-0 items-center">
        <SaveMarketButton added={added} locale={locale} onClick={() => onAdd(item.id)} />

      </span>
    </div>
  );
}


function SaveMarketButton({ added, locale, onClick, large = false }: { added: boolean; locale: Locale; onClick: () => void; large?: boolean }) {
  return <button type="button" aria-pressed={added}
    aria-label={locale === "fa" ? (added ? "حذف از دیده‌بان" : "ذخیره در دیده‌بان") : (added ? "Remove from watchlist" : "Save to watchlist")}
    onClick={onClick}
    className={`card flex shrink-0 items-center justify-center ${large ? "h-11 w-11" : "h-9 w-9"} ${added ? "text-income" : "muted"}`}>
    <Bookmark size={large ? 19 : 17} fill={added ? "currentColor" : "none"} />
  </button>;
}
