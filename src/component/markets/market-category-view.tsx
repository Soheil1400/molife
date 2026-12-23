"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { RefreshButton } from "@/component/action-icons";
import { MarketDetailDrawer } from "@/component/markets/market-detail-drawer";
import { MarketQuoteCard } from "@/component/markets/quote-row";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import { QuoteSkeleton } from "@/component/skeleton";
import type { MarketCatalogItem } from "@/model/market";
import { catalogMap, marketLabel } from "@/utils/market-catalog";
import { fetchMarkets, marketCatalogQuery, marketReturnsQuery, marketsQuery, queryKeys } from "@/utils/queries";

const domesticGoldIds = ["gold18", "gold24", "mesghal", "emami", "bahar", "half", "quarter"];

export function MarketCategoryView({ market }: { market: "crypto" | "gold" }) {
  const { dict, locale } = useApp();
  const fa = locale === "fa";
  const queryClient = useQueryClient();
  const [detail, setDetail] = useState<{ id: string; visible: boolean } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(false);
  const catalog = useQuery(marketCatalogQuery());
  const items = catalog.data?.items ?? [];
  const byId = catalogMap(items);
  const sections = market === "crypto" ? [{
    id: "crypto",
    title: null,
    items: items.filter((item) => item.category === "crypto"),
  }] : [
    {
      id: "online-gold",
      title: fa ? "طلای آنلاین" : "Online gold",
      items: items.filter((item) => item.category === "onlineGold"),
    },
    {
      id: "domestic-gold",
      title: fa ? "طلا و سکه" : "Gold and coins",
      items: domesticGoldIds.map((id) => byId[id]).filter((item): item is MarketCatalogItem => Boolean(item)),
    },
  ];
  const ids = sections.flatMap((section) => section.items.map((item) => item.id));
  const quotes = useQuery(marketsQuery(ids));
  const detailId = detail?.id ?? "";
  const history = useQuery({ ...marketReturnsQuery(detailId), enabled: Boolean(detailId) });
  const prices = new Map((quotes.data?.quotes ?? []).map((quote) => [quote.id, quote]));
  const title = market === "crypto" ? (fa ? "کریپتو" : "Crypto") : (fa ? "بازار طلا" : "Gold market");
  const updatedAt = quotes.data?.updatedAt;
  const latestTime = updatedAt ? new Date(updatedAt).toLocaleTimeString(fa ? "fa-IR" : "en-US") : "";

  async function refresh() {
    if (refreshing || ids.length === 0) return;
    setRefreshing(true);
    setRefreshError(false);
    try {
      queryClient.setQueryData(queryKeys.markets(ids), await fetchMarkets(ids, true));
    } catch {
      setRefreshError(true);
    } finally {
      setRefreshing(false);
    }
  }

  function openDetail(id: string) {
    setDetail({ id, visible: false });
    requestAnimationFrame(() => setDetail((current) => current?.id === id ? { id, visible: true } : current));
  }

  function closeDetail() {
    const id = detail?.id;
    if (!id) return;
    setDetail({ id, visible: false });
    window.setTimeout(
      () => setDetail((current) => current?.id === id && !current.visible ? null : current),
      280,
    );
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/markets" aria-label={dict.back} className="card flex h-11 w-11 items-center justify-center">
            <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
          <h1 className="text-2xl font-bold">{title}</h1>
        </div>
        <RefreshButton aria-label={dict.lastUpdate} disabled={refreshing || ids.length === 0} onClick={refresh} />
      </PageHeader>
      {latestTime ? <p className="muted mb-4 text-xs">{dict.lastUpdate}: {latestTime}</p> : null}
      {catalog.isError || quotes.isError || refreshError ? (
        <p className="card mb-4 p-4 text-center text-sm text-danger" role="status">{dict.error}</p>
      ) : null}
      {catalog.isPending ? (
        <QuoteSkeleton count={6} />
      ) : catalog.data ? (
        <div className="space-y-6">
          {sections.map((section) => (
            <section key={section.id} aria-label={section.title ?? title} className="space-y-3">
              {section.title ? <h2 className="text-base font-bold">{section.title}</h2> : null}
              {section.items.length === 0 ? (
                <p className="card muted p-4 text-center text-sm">{fa ? "آیتمی پیدا نشد" : "No markets found"}</p>
              ) : section.items.map((item) => {
                const quote = prices.get(item.id);
                const label = marketLabel(item, locale);
                return quote ? (
                  <MarketQuoteCard
                    key={item.id}
                    quote={quote}
                    locale={locale}
                    label={label}
                    staleLabel={dict.stale}
                    lowLabel={dict.lowPrice}
                    highLabel={dict.highPrice}
                    onOpen={() => openDetail(item.id)}
                  />
                ) : (
                  <div key={item.id} className="card quote-card flex items-center justify-between p-4">
                    <p className="font-semibold">{label}</p>
                    <span className="muted text-xs">
                      {quotes.isFetching ? "…" : "—"}
                    </span>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      ) : null}
      {detail ? (
        <MarketDetailDrawer
          visible={detail.visible}
          quote={prices.get(detail.id)}
          locale={locale}
          dict={dict}
          returnsState={history.isPending ? "loading" : (history.data ?? {
            id: detail.id, month: null, quarter: null, half: null, year: null,
          })}
          catalogItems={items}
          categories={catalog.data?.categories ?? []}
          onClose={closeDetail}
        />
      ) : null}
    </main>
  );
}
