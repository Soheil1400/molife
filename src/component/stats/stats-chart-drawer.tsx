"use client";

import { useEffect } from "react";
import { BackButton } from "@/component/back-button";
import { StatsCharts } from "@/component/stats-charts";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export function StatsChartDrawer({ categories, mode, locale, dict, visible, onClose, onSelectCategory }: {
  categories: Record<string, number>;
  mode: "income" | "expense";
  locale: Locale;
  dict: Dictionary;
  visible: boolean;
  onClose: () => void;
  onSelectCategory: (category: string) => void;
}) {
  const title = locale === "fa" ? "نمودار آمار" : "Statistics chart";
  useLockAppScroll();
  useEffect(() => {
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button type="button" aria-label={dict.cancel} onClick={onClose}
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`} />
      <section role="dialog" aria-modal="true" aria-label={title}
        className={`relative max-h-[82dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${visible ? "translate-y-0" : "translate-y-full"}`}>
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4 flex items-center gap-3">
          <BackButton onClick={onClose} />
          <div><h2 className="text-lg font-bold">{title}</h2><p className="muted text-xs">{mode === "income" ? dict.income : dict.expense}</p></div>
        </div>
        <StatsCharts section="chart" categories={categories} onSelectCategory={onSelectCategory} />
      </section>
    </div>
  );
}
