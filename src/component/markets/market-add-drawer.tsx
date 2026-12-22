"use client";

import { Check, ChevronDown } from "lucide-react";
import { PlusIcon } from "@/component/plus-icon";
import { MARKET_CATALOG, MARKET_CATEGORIES, marketLabel } from "@/utils/market-catalog";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { MarketCategoryId } from "@/model/market";

export function MarketAddDrawer({
  visible,
  locale,
  dict,
  watchlist,
  openCategory,
  onClose,
  onToggleCategory,
  onAdd,
}: {
  visible: boolean;
  locale: Locale;
  dict: Dictionary;
  watchlist: string[];
  openCategory: MarketCategoryId | null;
  onClose: () => void;
  onToggleCategory: (id: MarketCategoryId) => void;
  onAdd: (id: string) => void;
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
        className={`relative max-h-[82dvh] w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4">
          <p className="text-lg font-bold">{dict.addMarketItem}</p>
        </div>
        <div className="max-h-[64dvh] space-y-2 overflow-y-auto pb-4">
          {MARKET_CATEGORIES.map((category) => {
            const open = openCategory === category.id;
            const items = MARKET_CATALOG.filter((item) => item.category === category.id);
            return (
              <div key={category.id} className="overflow-hidden rounded-[14px] border border-line">
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-4 py-3 text-start font-semibold"
                  onClick={() => onToggleCategory(category.id)}
                >
                  <span>{locale === "fa" ? category.fa : category.en}</span>
                  <ChevronDown
                    size={18}
                    className={`muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-1 px-2 pb-2">
                      {items.map((item) => {
                        const added = watchlist.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-start"
                            onClick={() => onAdd(item.id)}
                            disabled={added}
                          >
                            <span className="flex items-center gap-3">
                              <img
                                src={item.logo}
                                alt=""
                                className="h-9 w-9 rounded-full bg-white object-cover"
                              />
                              <span className="font-medium">
                                {marketLabel(item.id, locale)}
                              </span>
                            </span>
                            {added ? (
                              <span className="muted flex items-center gap-1 text-xs">
                                <Check size={14} />
                                {dict.alreadyAdded}
                              </span>
                            ) : (
                              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-ink">
                                <PlusIcon size={16} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
