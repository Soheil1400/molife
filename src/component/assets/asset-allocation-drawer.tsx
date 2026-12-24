"use client";

import { useEffect, useState } from "react";
import { ArcElement, Chart as ChartJS, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { BackButton } from "@/component/back-button";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";
import { assetAllocation, type AllocationMode } from "@/utils/asset-allocation";
import { assetLabel } from "@/utils/assets";
import { formatToman, formatQuantity } from "@/utils/format";
import type { AssetGroup } from "@/model/asset";
import type { MarketCatalogItem, MarketCategory } from "@/model/market";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

ChartJS.register(ArcElement, Tooltip);
const COLORS = ["#16a34a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899", "#0891b2", "#ef4444", "#64748b", "#84cc16", "#14b8a6", "#6366f1", "#f97316"];
export function AssetAllocationDrawer({ groups, catalog, categories, locale, dict, visible, onClose }: {
  groups: AssetGroup[];
  catalog: Record<string, MarketCatalogItem | undefined>;
  categories: MarketCategory[];
  locale: Locale;
  dict: Dictionary;
  visible: boolean;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<AllocationMode>("symbol");
  const fa = locale === "fa";
  const title = fa ? "ترکیب دارایی‌ها" : "Asset allocation";
  const entries = assetAllocation(groups, catalog, mode);
  const total = entries.reduce((sum, entry) => sum + entry.value, 0);
  const incomplete = groups.some(group => group.lots.some(lot => lot.priceUnavailable) || !Number.isFinite(group.liveValue) || group.liveValue <= 0);
  const labels = entries.map(({ key }) => {
    if (mode === "symbol") return assetLabel(key, catalog, locale, dict);
    if (key === "cash") return dict.cashCategory;
    const category = categories.find(item => item.id === key);
    return category ? category[locale] : fa ? "سایر" : "Other";
  });
  const percent = (value: number) => `${formatQuantity(Math.round(value * 100) / 100, locale)}${fa ? "٪" : "%"}`;
  useLockAppScroll();
  useEffect(() => {
    function key(event: KeyboardEvent) { if (event.key === "Escape") onClose(); }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return <div className="fixed inset-0 z-40 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
    <button type="button" aria-label={dict.cancel} onClick={onClose} className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`} />
    <section className={`relative max-h-[82dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-6 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${visible ? "translate-y-0" : "translate-y-full"}`}>
      <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
      <div className="mb-4 flex items-center gap-3"><BackButton onClick={onClose} /><h2 className="text-lg font-bold">{title}</h2></div>
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-bg p-1" role="group" aria-label={title}>
        {(["symbol", "category"] as const).map(item => <button key={item} type="button" aria-pressed={mode === item} onClick={() => setMode(item)} className={`rounded-lg py-2 text-sm font-semibold ${mode === item ? "accent-btn" : "muted"}`}>{item === "symbol" ? (fa ? "نماد" : "Symbol") : (fa ? "دسته" : "Category")}</button>)}
      </div>
      {entries.length ? <>
        <div className="relative mx-auto mb-5 h-48 w-48">
          <Doughnut
            aria-label={title}
            role="img"
            data={{ labels, datasets: [{ data: entries.map(entry => entry.value), backgroundColor: entries.map((_, i) => COLORS[i % COLORS.length]), borderWidth: 0 }] }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              cutout: "70%",
              plugins: {
                legend: { display: false },
                tooltip: {
                  rtl: fa,
                  textDirection: fa ? "rtl" : "ltr",
                  titleFont: ({ chart }) => ({ family: getComputedStyle(chart.canvas).fontFamily, weight: 700 }),
                  bodyFont: ({ chart }) => ({ family: getComputedStyle(chart.canvas).fontFamily }),
                  callbacks: { label: item => `${formatToman(Number(item.raw), locale)} · ${percent(entries[item.dataIndex].percent)}` },
                },
              },
            }}
          />
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
            <span className="muted text-xs">{dict.totalAssets}</span>
            <span className="mt-1 break-all text-xs font-bold">{formatToman(total, locale)}</span>
          </div>
        </div>
        <div className="space-y-2">{entries.map((entry, i) => <div key={entry.key} className="flex items-center justify-between gap-3 rounded-xl bg-bg px-3 py-2">
          <div className="flex min-w-0 items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} /><div className="min-w-0"><p className="truncate text-sm font-semibold">{labels[i]}</p><p className="muted text-xs">{formatToman(entry.value, locale)}</p></div></div>
          <span className="shrink-0 text-sm font-bold tabular-nums">{percent(entry.percent)}</span>
        </div>)}</div>
      </> : <p className="muted py-8 text-center text-sm">{fa ? "دارایی با ارزش قابل محاسبه موجود نیست." : "No assets with available value."}</p>}
      {incomplete ? <p className="muted mt-3 text-xs">{fa ? "سهم‌ها بر اساس ارزش‌های موجود محاسبه شده‌اند؛ قیمت بعضی دارایی‌ها ممکن است ناقص یا قدیمی باشد." : "Shares are based on available valuations; some prices may be missing or stale."}</p> : null}
    </section>
  </div>;
}
