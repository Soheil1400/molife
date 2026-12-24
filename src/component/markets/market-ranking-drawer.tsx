"use client";

import { useEffect, useRef } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { MarketRange } from "@/utils/market-history";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";

const ranges = ["month", "quarter", "half", "year"] as const satisfies readonly MarketRange[];

export function MarketRankingDrawer({
  locale,
  dict,
  range,
  labels,
  onSelect,
  onClose,
}: {
  locale: Locale;
  dict: Dictionary;
  range: MarketRange | null;
  labels: Record<MarketRange, string>;
  onSelect: (range: MarketRange) => void;
  onClose: () => void;
}) {
  const initial = useRef<HTMLButtonElement>(null);
  useLockAppScroll();
  useEffect(() => initial.current?.focus(), []);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        } else if (event.key === "Tab") {
          const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("section button");
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }
      }}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-black/35 transition-opacity duration-300 starting:opacity-0" onClick={onClose} />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="market-ranking-title"
        className="relative w-full max-w-[430px] rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out motion-reduce:transition-none starting:translate-y-full"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="market-ranking-title" className="flex items-center gap-2 font-bold">
            <SlidersHorizontal size={17} aria-hidden="true" />
            {locale === "fa" ? "بیشترین بازده" : "Highest return"}
          </h2>
          <button type="button" className="card flex h-9 w-9 items-center justify-center" onClick={onClose} aria-label={dict.cancel}>
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {ranges.map((key) => (
            <button
              key={key}
              ref={key === (range ?? "month") ? initial : undefined}
              type="button"
              aria-pressed={key === range}
              onClick={() => onSelect(key)}
              className={`min-h-11 rounded-xl border border-line px-3 text-sm font-semibold ${key === range ? "bg-accent text-accent-ink" : "bg-bg"}`}
            >
              {labels[key]}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
