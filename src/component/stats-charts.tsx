"use client";

import { ArcElement, Chart as ChartJS, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { transactionCategoryLabel } from "@/utils/transaction-category";
import { TxIcon } from "@/component/tx-icon";
import { useApp } from "./providers";
import { categoryColor } from "@/utils/category-colors";
import { formatGrouped, formatPlainNumber, formatToman } from "@/utils/format";

ChartJS.register(ArcElement, Tooltip);

export function StatsCharts({
  categories,
  onSelectCategory,
  section = "all",
}: {
  categories: Record<string, number>;
  onSelectCategory?: (category: string) => void;
  section?: "all" | "chart" | "breakdown";
}) {
  const { dict, locale } = useApp();
  const custom = useTxCategories();
  const categoryEntries = Object.entries(categories).sort((a, b) => b[1] - a[1]);
  const total = categoryEntries.reduce((sum, [, value]) => sum + value, 0);
  const clickable = Boolean(onSelectCategory);

  function selectCategory(category: string) {
    onSelectCategory?.(category);
  }

  return (
    <div className="space-y-4">
      {section !== "breakdown" ? <section className="card p-4">
        <h2 className="mb-3 font-semibold">{dict.byCategory}</h2>
        {categoryEntries.length === 0 ? (
          <p className="muted text-sm">{dict.emptyTx}</p>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-40 w-40 overflow-hidden [&_canvas]:h-full [&_canvas]:w-full">
              <Doughnut
                data={{
                  labels: categoryEntries.map(([key]) => transactionCategoryLabel(key, dict, custom.get(key))),
                  datasets: [
                    {
                      data: categoryEntries.map(([, value]) => value),
                      backgroundColor: categoryEntries.map(([key]) => custom.get(key)?.color ?? categoryColor(key)),
                      borderWidth: 0,
                      hoverOffset: 4,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: "68%",
                  onClick: (_event, elements) => {
                    const index = elements[0]?.index;
                    const key = index != null ? categoryEntries[index]?.[0] : undefined;
                    if (key) selectCategory(key);
                  },
                  onHover: (event, elements) => {
                    const target = event.native?.target;
                    if (target instanceof HTMLElement) {
                      target.style.cursor =
                        clickable && elements.length > 0 ? "pointer" : "default";
                    }
                  },
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      rtl: locale === "fa",
                      textDirection: locale === "fa" ? "rtl" : "ltr",
                      titleFont: ({ chart }) => ({ family: getComputedStyle(chart.canvas).fontFamily, weight: 700 }),
                      bodyFont: ({ chart }) => ({ family: getComputedStyle(chart.canvas).fontFamily }),
                      callbacks: {
                        label: (item) => formatToman(Number(item.raw ?? 0), locale),
                      },
                    },
                  },
                }}
              />
            </div>
            <div className="w-full space-y-1">
              {categoryEntries.map(([key, value]) => {
                const content = (
                  <>
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: custom.get(key)?.color ?? categoryColor(key) }}
                      />
                      <span className="truncate">
                        {transactionCategoryLabel(key, dict, custom.get(key))}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold">{formatGrouped(value, locale)}</span>
                  </>
                );
                return clickable ? (
                  <button
                    key={key}
                    type="button"
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-1 py-1.5 text-start text-sm hover:bg-bg"
                    onClick={() => selectCategory(key)}
                  >
                    {content}
                  </button>
                ) : (
                  <div key={key} className="flex items-center justify-between gap-2 text-sm">
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section> : null}

      {section !== "chart" ? <section className="card p-4">
        <h2 className="mb-3 font-semibold">{dict.breakdown}</h2>
        {categoryEntries.length === 0 ? (
          <p className="muted text-sm">{dict.emptyTx}</p>
        ) : (
          <div className="space-y-1">
            {categoryEntries.map(([key, value]) => {
              const percent = total > 0 ? Math.round((value / total) * 100) : 0;
              const content = (
                <>
                  <div className="flex items-center gap-3">
                    <TxIcon category={key} size={44} colored />
                    <div>
                      <p className="font-medium">{transactionCategoryLabel(key, dict, custom.get(key))}</p>
                      <p className="muted text-xs">
                        {formatPlainNumber(percent, locale)}
                        {locale === "fa" ? "٪" : "%"}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold">{formatToman(value, locale)}</p>
                </>
              );
              return clickable ? (
                <button
                  key={key}
                  type="button"
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-1 py-1.5 text-start hover:bg-bg"
                  onClick={() => selectCategory(key)}
                >
                  {content}
                </button>
              ) : (
                <div key={key} className="flex items-center justify-between gap-3">
                  {content}
                </div>
              );
            })}
          </div>
        )}
      </section> : null}
    </div>
  );
}
