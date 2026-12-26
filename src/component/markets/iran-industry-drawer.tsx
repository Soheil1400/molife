"use client";

import { useEffect, useRef } from "react";
import { Layers, X } from "lucide-react";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import { toLocaleDigits } from "@/utils/format";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";

export type IranIndustryOption = {
  id: string;
  label: string;
  count: number;
};

export function IranIndustryDrawer({
  locale,
  dict,
  selected,
  options,
  onSelect,
  onClose,
}: {
  locale: Locale;
  dict: Dictionary;
  selected: string;
  options: IranIndustryOption[];
  onSelect: (id: string) => void;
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
        }
      }}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-black/35" onClick={onClose} />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="iran-industry-title"
        className="relative max-h-[82dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)]"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="iran-industry-title" className="flex items-center gap-2 font-bold">
            <Layers size={17} aria-hidden="true" />
            {locale === "fa" ? "دسته‌بندی سهام" : "Stock categories"}
          </h2>
          <button type="button" className="card flex h-9 w-9 items-center justify-center" onClick={onClose} aria-label={dict.cancel}>
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="space-y-2">
          {options.map((option, index) => {
            const active = option.id === selected;
            return (
              <button
                key={option.id}
                ref={index === 0 ? initial : undefined}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(option.id)}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-line px-3 text-sm font-semibold ${
                  active ? "bg-accent text-accent-ink" : "bg-bg"
                }`}
              >
                <span>{option.label}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${active ? "bg-black/10" : "bg-card text-muted"}`}>
                  {toLocaleDigits(String(option.count), locale)}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
