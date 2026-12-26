"use client";

import { FormEvent, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { AssetActionButton } from "@/component/assets/asset-action-button";
import { AssetIcon } from "@/component/asset-icon";
import { AssetFormFields } from "@/component/assets/asset-form-fields";
import { BackButton } from "@/component/back-button";
import { MarketCategoryIcon } from "@/component/markets/market-category-icon";
import { Skeleton } from "@/component/skeleton";
import {
  isHoldableMarketItem,
  assetLabel,
  assetLogo,
  catalogItemForAsset,
} from "@/utils/assets";
import {
  catalogMap,
  marketItemMatches,
  marketKindBadge,
  marketLabel,
  normalizeMarketSearch,
} from "@/utils/market-catalog";
import { MarketKindBadge } from "@/component/markets/market-kind-badge";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type {
  MarketCatalogItem,
  MarketCategory,
  MarketCategoryId,
} from "@/model/market";

export function AssetAddDrawer({
  visible,
  adding,
  pending,
  addStep,
  addTitle,
  category,
  type,
  quantity,
  accountName,
  buyPrice,
  error,
  locale,
  dict,
  rtl,
  catalogItems,
  categories,
  catalogPending,
  onClose,
  onBack,
  onPickCash,
  onPickCategory,
  onPickType,
  onQuantity,
  onAccountName,
  onBuyPrice,
  onSubmit,
}: {
  visible: boolean;
  adding: boolean;
  pending: boolean;
  addStep: number;
  addTitle: string;
  category: MarketCategoryId | null;
  type: string;
  quantity: string;
  accountName: string;
  buyPrice: string;
  error: string;
  locale: Locale;
  dict: Dictionary;
  rtl: boolean;
  catalogItems: MarketCatalogItem[];
  categories: MarketCategory[];
  catalogPending: boolean;
  onClose: () => void;
  onBack: () => void;
  onPickCash: () => void;
  onPickCategory: (id: MarketCategoryId) => void;
  onPickType: (type: string) => void;
  onQuantity: (value: string) => void;
  onAccountName: (value: string) => void;
  onBuyPrice: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
}) {
  const addStepRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const [addHeight, setAddHeight] = useState<number>();
  const [viewport, setViewport] = useState<{ top: number; height: number }>();
  const formId = useId();
  const [query, setQuery] = useState("");
  const searching = normalizeMarketSearch(query).length > 0;
  const holdableItems = useMemo(
    () => catalogItems.filter(isHoldableMarketItem),
    [catalogItems],
  );
  const itemsById = useMemo(() => catalogMap(catalogItems), [catalogItems]);
  const holdableCategories = useMemo(() => {
    const ids = new Set(holdableItems.map((item) => item.category));
    return categories.filter((item) => ids.has(item.id));
  }, [categories, holdableItems]);
  const categoryItems = useMemo(() => {
    if (!category) return [];
    return holdableItems.filter((item) => item.category === category);
  }, [category, holdableItems]);
  const visibleCategories = useMemo(() => {
    if (!searching) return holdableCategories;
    return holdableCategories.filter((item) =>
      normalizeMarketSearch(locale === "fa" ? item.fa : item.en).includes(
        normalizeMarketSearch(query),
      ),
    );
  }, [holdableCategories, locale, query, searching]);
  const searchItems = useMemo(() => {
    if (!searching) return [];
    const source = category
      ? holdableItems.filter((item) => item.category === category)
      : holdableItems;
    return source.filter((item) => marketItemMatches(item, query, locale));
  }, [category, holdableItems, locale, query, searching]);
  const cashMatches =
    !category &&
    (!searching ||
      normalizeMarketSearch(dict.cash).includes(normalizeMarketSearch(query)) ||
      normalizeMarketSearch(dict.cashCategory).includes(normalizeMarketSearch(query)));
  const selectedItem = catalogItemForAsset(type, itemsById);
  const Chevron = locale === "fa" ? ChevronLeft : ChevronRight;

  useLayoutEffect(() => {
    if (!adding) return;
    const node = addStepRefs.current[addStep];
    if (!node) return;
    const visualViewport = window.visualViewport;
    const update = () => {
      const height = visualViewport?.height ?? window.innerHeight;
      const top = visualViewport?.offsetTop ?? 0;
      setViewport((current) => current?.height === height && current.top === top ? current : { height, top });
      setAddHeight(Math.min(node.scrollHeight, Math.round(height * 0.56)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    visualViewport?.addEventListener("resize", update);
    visualViewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      visualViewport?.removeEventListener("resize", update);
      visualViewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [
    adding,
    addStep,
    category,
    type,
    error,
    locale,
    query,
    catalogPending,
    categoryItems.length,
    searchItems.length,
  ]);

  function pickType(id: string) {
    setQuery("");
    onPickType(id);
  }

  return (
    <div
      className="fixed inset-x-0 top-0 bottom-0 z-40 flex items-end justify-center"
      style={viewport ? { top: viewport.top, height: viewport.height, bottom: "auto" } : undefined}
    >
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        disabled={pending}
        onClick={onClose}
      />
      <div
        className={`relative flex max-h-[82%] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-4 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 shrink-0 rounded-full bg-line" />
        <div className="mb-4 flex shrink-0 items-center gap-3">
          {addStep > 0 ? <BackButton disabled={pending} onClick={onBack} /> : null}
          <div>
            <p className="text-lg font-bold">{dict.addAsset}</p>
            <p className="muted text-sm">{addTitle}</p>
          </div>
        </div>
        {addStep < 2 ? (
          <label className="relative mb-4 block shrink-0">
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
        ) : null}
        <div
          className="min-h-0 overflow-hidden transition-[height] duration-300 ease-out"
          style={{ height: addHeight, maxHeight: "56dvh" }}
        >
          <div
            className="flex h-full transition-transform duration-300 ease-out"
            style={{
              alignItems: "flex-start",
              transform: `translateX(${rtl ? addStep * 100 : -addStep * 100}%)`,
            }}
          >
            <div
              ref={(node) => {
                addStepRefs.current[0] = node;
              }}
              className="max-h-full w-full shrink-0 space-y-2 overflow-y-auto pb-2"
              inert={addStep === 0 ? undefined : true}
            >
              {catalogPending ? (
                <>
                  <Skeleton className="h-12 w-full rounded-2xl" />
                  <Skeleton className="h-12 w-full rounded-2xl" />
                  <Skeleton className="h-12 w-full rounded-2xl" />
                </>
              ) : searching ? (
                <>
                  {cashMatches ? <CashRow dict={dict} onClick={onPickCash} /> : null}
                  {!category
                    ? visibleCategories.map((item) => (
                        <CategoryRow
                          key={item.id}
                          category={item.id}
                          label={locale === "fa" ? item.fa : item.en}
                          Chevron={Chevron}
                          onClick={() => {
                            setQuery("");
                            onPickCategory(item.id);
                          }}
                        />
                      ))
                    : null}
                  {searchItems.map((item) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      locale={locale}
                      onClick={() => pickType(item.id)}
                    />
                  ))}
                  {!cashMatches &&
                  visibleCategories.length === 0 &&
                  searchItems.length === 0 ? (
                    <p className="muted px-2 py-6 text-center text-sm">{dict.noMarketResults}</p>
                  ) : null}
                </>
              ) : (
                <>
                  <CashRow dict={dict} onClick={onPickCash} />
                  {holdableCategories.map((item) => (
                    <CategoryRow
                      key={item.id}
                      category={item.id}
                      label={locale === "fa" ? item.fa : item.en}
                      Chevron={Chevron}
                      onClick={() => onPickCategory(item.id)}
                    />
                  ))}
                </>
              )}
            </div>
            <div
              ref={(node) => {
                addStepRefs.current[1] = node;
              }}
              className="max-h-full w-full shrink-0 space-y-2 overflow-y-auto pb-2"
              inert={addStep === 1 ? undefined : true}
            >
              {addStep === 1
                ? (searching ? searchItems : categoryItems).map((item) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      locale={locale}
                      onClick={() => pickType(item.id)}
                    />
                  ))
                : null}
              {addStep === 1 && searching && searchItems.length === 0 ? (
                <p className="muted px-2 py-6 text-center text-sm">{dict.noMarketResults}</p>
              ) : null}
            </div>
            <div
              ref={(node) => {
                addStepRefs.current[2] = node;
              }}
              className="max-h-full w-full shrink-0 overflow-y-auto pb-2"
              inert={addStep === 2 ? undefined : true}
            >
              <AssetFormFields
                formId={formId}
                type={type}
                label={assetLabel(type, itemsById, locale, dict)}
                logo={assetLogo(type, itemsById)}
                category={selectedItem?.category}
                unit={selectedItem?.unit ?? (type === "gold_global" ? "usd" : null)}
                quantity={quantity}
                accountName={accountName}
                buyPrice={buyPrice}
                error={error}
                locale={locale}
                dict={dict}
                onQuantity={onQuantity}
                onAccountName={onAccountName}
                onBuyPrice={onBuyPrice}
                onSubmit={onSubmit}
              />
            </div>
          </div>
        </div>
        {addStep === 2 ? (
          <AssetActionButton
            pending={pending}
            type="submit"
            form={formId}
            className="accent-btn mt-2 w-full shrink-0 rounded-lg py-3 font-semibold"
          >
            {dict.save}
          </AssetActionButton>
        ) : null}
      </div>
    </div>
  );
}

function CashRow({ dict, onClick }: { dict: Dictionary; onClick: () => void }) {
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-3 text-start"
      onClick={onClick}
    >
      <AssetIcon type="cash" size={36} />
      <span className="font-semibold">{dict.cash}</span>
    </button>
  );
}

function CategoryRow({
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

function ItemRow({
  item,
  locale,
  onClick,
}: {
  item: MarketCatalogItem;
  locale: Locale;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-3 text-start"
      onClick={onClick}
    >
      <AssetIcon type={item.id} logo={item.logo} size={36} />
      <span className="flex min-w-0 flex-wrap items-center gap-1 font-semibold">
        <span>{marketLabel(item, locale)}</span>
        <MarketKindBadge label={marketKindBadge(item, locale)} />
      </span>
    </button>
  );
}
