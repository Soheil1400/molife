"use client";

import { useState } from "react";
import {
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
} from "chart.js";
import { Line } from "react-chartjs-2";
import type { Locale } from "@/model/constants";
import type { MarketReturns, MarketUnit } from "@/model/market";
import { formatMarketPrice, formatPercent } from "@/utils/format";
import {
  MARKET_RANGES,
  marketAxisLabel,
  marketHistoryChange,
  marketHistoryRange,
  type MarketRange,
} from "@/utils/market-history";

ChartJS.register(LinearScale, LineElement, PointElement, Filler, Tooltip);

const ranges = Object.keys(MARKET_RANGES) as MarketRange[];

export function MarketHistoryChart({
  returnsState,
  locale,
  unit,
  tomanDigits,
  labels,
}: {
  returnsState: MarketReturns | "loading" | undefined;
  locale: Locale;
  unit: MarketUnit;
  tomanDigits?: number;
  labels: Record<MarketRange, string>;
}) {
  const [range, setRange] = useState<MarketRange>("month");
  const selectedIndex = ranges.indexOf(range);
  const fa = locale === "fa";
  const heading = fa ? "نمودار تغییرات" : "Market history";
  const loading = returnsState === "loading" || returnsState == null;
  const data = returnsState === "loading" ? undefined : returnsState;
  const points = marketHistoryRange(data?.history ?? [], range);
  const latest = points.at(-1);
  const change = marketHistoryChange(points);
  const trend = change == null || change === 0 ? 0 : Math.sign(change);
  const color = trend > 0 ? "#0e986e" : trend < 0 ? "#e05262" : "#7a8178";
  const formatValue = (value: number) => formatMarketPrice(value, unit, locale, tomanDigits);
  const date = new Intl.DateTimeFormat(fa ? "fa-IR" : "en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const tickFormat = new Intl.NumberFormat(fa ? "fa-IR" : "en-US", {
    notation: unit === "percent" ? "standard" : "compact",
    maximumSignificantDigits: 5,
  });
  const preciseTickFormat = new Intl.NumberFormat(fa ? "fa-IR" : "en-US", {
    maximumSignificantDigits: 12,
  });
  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    parsing: false,
    interaction: { mode: "nearest", axis: "x", intersect: false },
    layout: { padding: { left: 0, right: 4, top: 8, bottom: 4 } },
    scales: {
      x: {
        type: "linear",
        display: false,
        min: points[0]?.t,
        max: latest?.t,
      },
      y: {
        type: "linear",
        position: "left",
        grace: "12%",
        border: { display: false },
        grid: {
          drawTicks: false,
          color: ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue("--line").trim() || "#e4e7df",
        },
        ticks: {
          count: 6,
          autoSkip: false,
          padding: 6,
          color: ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue("--muted").trim() || "#7a8178",
          font: ({ chart }) => ({ family: getComputedStyle(chart.canvas).fontFamily, size: 9 }),
          callback: (value, _index, ticks) => {
            const distinct = new Set(ticks.map((tick) => tickFormat.format(tick.value)));
            const formatter = distinct.size === ticks.length ? tickFormat : preciseTickFormat;
            const label = formatter.format(Number(value));
            return marketAxisLabel(label, unit, locale);
          },
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        rtl: fa,
        titleFont: ({ chart }) => ({
          family: getComputedStyle(chart.canvas).fontFamily,
          size: 12,
          weight: 700,
        }),
        bodyFont: ({ chart }) => ({
          family: getComputedStyle(chart.canvas).fontFamily,
          size: 11,
        }),
        callbacks: {
          title: ([item]) => {
            const time = item?.parsed.x;
            return time == null ? "" : date.format(time * 1000);
          },
          label: ({ parsed }) => parsed.y == null ? "" : formatValue(parsed.y),
        },
      },
    },
  };

  return (
    <section aria-label={heading} className="my-4 rounded-2xl bg-bg py-4">
      <h3 className="muted px-4 text-xs font-semibold">{heading}</h3>
      {latest && change != null ? (
        <div className="mt-1 space-y-1 px-4" aria-live="polite">
          <p className="text-lg font-bold tabular-nums">{formatValue(latest.p)}</p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className={trend > 0 ? "font-bold text-income" : trend < 0 ? "font-bold text-danger" : "muted"}>
              {formatPercent(change, locale)}
            </span>
            <span className="muted" dir="auto">
              {date.formatRange(points[0].t * 1000, latest.t * 1000)}
            </span>
          </p>
        </div>
      ) : null}
      <div className="relative my-2 h-32 w-full overflow-hidden sm:h-36" dir="ltr">
        {latest ? (
          <Line
            dir={fa ? "rtl" : "ltr"}
            role="img"
            aria-label={`${heading} · ${labels[range]}`}
            options={options}
            data={{
              datasets: [{
                data: points.map((point) => ({ x: point.t, y: point.p })),
                borderColor: color,
                backgroundColor: ({ chart }) => {
                  const area = chart.chartArea;
                  if (!area) return `${color}22`;
                  const gradient = chart.ctx.createLinearGradient(0, area.top, 0, area.bottom);
                  gradient.addColorStop(0, `${color}45`);
                  gradient.addColorStop(1, `${color}00`);
                  return gradient;
                },
                fill: "start",
                borderWidth: 2,
                capBezierPoints: true,
                cubicInterpolationMode: "monotone",
                pointRadius: (point) => point.dataIndex === points.length - 1 ? 2 : 0,
                pointHoverRadius: 4,
              }],
            }}
          />
        ) : loading ? (
          <div className="h-full animate-pulse rounded-xl bg-card" role="status" aria-label={fa ? "در حال دریافت تاریخچه" : "Loading history"} />
        ) : (
          <p className="muted flex h-full items-center justify-center text-center text-sm" role="status">
            {fa ? "دادهٔ کافی برای این بازه نیست" : "Not enough data for this period"}
          </p>
        )}
      </div>
      <div
        className="mx-4 rounded-full border border-line bg-card p-1"
        dir={fa ? "rtl" : "ltr"}
        role="group"
        aria-label={fa ? "بازهٔ نمودار" : "Chart period"}
      >
        <div className="relative grid grid-cols-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/4 rounded-full bg-ink transition-[inset-inline-start] duration-300 ease-in-out motion-reduce:transition-none"
            style={{ insetInlineStart: `${selectedIndex * 25}%` }}
          />
          {ranges.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              aria-pressed={key === range}
              className={`relative z-10 rounded-full py-1.5 text-[9.5px] font-semibold leading-4 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none ${key === range ? "text-card" : "text-muted"}`}
            >
              {labels[key]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
