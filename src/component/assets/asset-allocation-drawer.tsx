"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { BackButton } from "@/component/back-button";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";
import { assetAllocation, type AllocationMode } from "@/utils/asset-allocation";
import { assetLabel } from "@/utils/assets";
import { formatGrouped, formatToman, formatQuantity } from "@/utils/format";
import type { AssetGroup } from "@/model/asset";
import type { MarketCatalogItem, MarketCategory } from "@/model/market";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

const COLORS = ["#16a34a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899", "#0891b2", "#ef4444", "#64748b", "#84cc16", "#14b8a6", "#6366f1", "#f97316"];
// Explicit intrinsic dimensions keep the chart visible even if a mobile
// browser collapses an empty aspect-ratio/grid box.
const CHART_SIZE = 208;
const CENTER = CHART_SIZE / 2;
const HOLE_RADIUS = 74;
const RING_WIDTH = CENTER - HOLE_RADIUS;
const RING_RADIUS = CENTER - RING_WIDTH / 2;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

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
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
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
  const selectedIndex = entries.findIndex(entry => entry.key === selectedKey);
  const selected = entries[selectedIndex];
  // Each segment is measured along the same SVG circle, clockwise from the top.
  const slices = entries.reduce<Array<{ start: number; end: number; color: string }>>((acc, entry, i) => {
    const start = acc[i - 1]?.end ?? 0;
    const end = i === entries.length - 1 ? 100 : Math.min(100, start + entry.percent);
    acc.push({ start, end, color: COLORS[i % COLORS.length] });
    return acc;
  }, []);
  function toggleEntry(key: string) {
    setSelectedKey(current => current === key ? null : key);
  }
  function selectSlice(event: MouseEvent<HTMLButtonElement>) {
    // Keyboard activation cycles through the slices; tapping uses the actual ring geometry.
    if (event.detail === 0) {
      setSelectedKey(entries[selectedIndex + 1]?.key ?? null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const radius = Math.min(rect.width, rect.height) / 2;
    const distance = Math.hypot(x, y);
    if (distance <= radius * (HOLE_RADIUS / CENTER)) {
      setSelectedKey(null);
      return;
    }
    if (distance > radius) return;
    const position = ((Math.atan2(x, -y) * 180 / Math.PI + 360) % 360) / 3.6;
    const index = slices.findIndex(slice => position >= slice.start && position < slice.end);
    if (index >= 0) toggleEntry(entries[index].key);
  }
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
        {(["symbol", "category"] as const).map(item => <button key={item} type="button" aria-pressed={mode === item} onClick={() => { setMode(item); setSelectedKey(null); }} className={`rounded-lg py-2 text-sm font-semibold ${mode === item ? "accent-btn" : "muted"}`}>{item === "symbol" ? (fa ? "نماد" : "Symbol") : (fa ? "دسته" : "Category")}</button>)}
      </div>
      {entries.length ? <>
        <div style={{ display: "flex", justifyContent: "center", width: "100%", marginBottom: 20 }}>
          <button type="button" data-testid="allocation-chart" onClick={selectSlice}
            aria-label={fa ? "نمودار ترکیب دارایی‌ها؛ انتخاب سهم" : "Asset allocation chart; select a slice"}
            dir="ltr" className="rounded-full focus-visible:outline-2 focus-visible:outline-accent"
            style={{ position: "relative", display: "block", flex: `0 0 ${CHART_SIZE}px`, width: CHART_SIZE, height: CHART_SIZE, minWidth: CHART_SIZE, minHeight: CHART_SIZE, padding: 0, border: 0, background: "transparent" }}>
            <svg xmlns="http://www.w3.org/2000/svg" width={CHART_SIZE} height={CHART_SIZE}
              viewBox={`0 0 ${CHART_SIZE} ${CHART_SIZE}`} aria-hidden="true" focusable="false"
              style={{ display: "block", position: "absolute", top: 0, left: 0, pointerEvents: "none" }}>
              {slices.map(({ start, end, color }, i) => {
                const length = CIRCUMFERENCE * (end - start) / 100;
                if (length <= 0) return null;
                return <circle key={entries[i].key}
                  cx={CENTER} cy={CENTER} r={RING_RADIUS} fill="none" stroke={color}
                  strokeWidth={RING_WIDTH} strokeLinecap="butt"
                  strokeDasharray={end - start >= 100 ? undefined : `${length} ${CIRCUMFERENCE - length}`}
                  strokeDashoffset={-CIRCUMFERENCE * start / 100}
                  transform={`rotate(-90 ${CENTER} ${CENTER})`} />;
              })}
            </svg>
            <span dir={fa ? "rtl" : "ltr"} aria-live="polite"
              style={{ position: "absolute", top: RING_WIDTH, left: RING_WIDTH, width: HOLE_RADIUS * 2, height: HOLE_RADIUS * 2, boxSizing: "border-box", padding: "0 9px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, textAlign: "center", pointerEvents: "none" }}>
              <span className="muted w-full truncate text-xs" title={selected ? labels[selectedIndex] : dict.totalAssets}>{selected ? labels[selectedIndex] : dict.totalAssets}</span>
              <span dir="ltr" className="w-full break-all text-xs leading-tight font-bold tabular-nums">{formatGrouped(Math.round(selected?.value ?? total), locale)}</span>
              <span className="muted text-[11px] leading-tight">{dict.toman}</span>
              {selected ? <span className="mt-1 text-xs font-bold tabular-nums">{percent(selected.percent)}</span> : null}
            </span>
          </button>
        </div>
        <div className="space-y-2">{entries.map((entry, i) => <button key={entry.key} type="button" aria-pressed={selectedKey === entry.key} onClick={() => toggleEntry(entry.key)} className={`flex w-full items-center justify-between gap-3 rounded-xl bg-bg px-3 py-2 text-start ${selectedKey === entry.key ? "ring-1 ring-inset ring-accent" : ""}`}>
          <div className="flex min-w-0 items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} /><div className="min-w-0"><p className="truncate text-sm font-semibold">{labels[i]}</p><p className="muted text-xs">{formatToman(entry.value, locale)}</p></div></div>
          <span className="shrink-0 text-sm font-bold tabular-nums">{percent(entry.percent)}</span>
        </button>)}</div>
      </> : <p className="muted py-8 text-center text-sm">{fa ? "دارایی با ارزش قابل محاسبه موجود نیست." : "No assets with available value."}</p>}
      {incomplete ? <p className="muted mt-3 text-xs">{fa ? "سهم‌ها بر اساس ارزش‌های موجود محاسبه شده‌اند؛ قیمت بعضی دارایی‌ها ممکن است ناقص یا قدیمی باشد." : "Shares are based on available valuations; some prices may be missing or stale."}</p> : null}
    </section>
  </div>;
}
