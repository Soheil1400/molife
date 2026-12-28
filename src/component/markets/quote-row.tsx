"use client";

import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical, Trophy, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { SilverStatusBadge } from "@/component/markets/silver-platform-quote";
import { MarketClosedBadge } from "@/component/markets/market-session-info";
import { MarketKindBadge } from "@/component/markets/market-kind-badge";
import { TrashButton } from "@/component/action-icons";
import { AnimatedNumber } from "@/component/animated-number";
import { AppImage } from "@/component/app-image";
import { Skeleton } from "@/component/skeleton";
import { formatMarketPrice, formatPercent } from "@/utils/format";
import { quoteDigits } from "@/utils/market-watchlist";
import type { Locale } from "@/model/constants";
import type { MarketCategoryId, MarketQuote } from "@/model/market";

export function QuoteRow({
  quote,
  marketId,
  logo,
  loading = false,
  index,
  locale,
  label,
  staleLabel,
  marketCategory,
  kindBadge,
  lowLabel,
  highLabel,
  reorderLabel,
  removeLabel,
  editing,
  suppressOpenRef,
  onRemove,
  onOpen,
}: {
  quote?: MarketQuote;
  marketId: string;
  logo?: string;
  loading?: boolean;
  index: number;
  locale: Locale;
  label: string;
  staleLabel: string;
  marketCategory?: MarketCategoryId;
  kindBadge?: string | null;
  lowLabel: string;
  highLabel: string;
  reorderLabel: string;
  removeLabel: string;
  editing: boolean;
  suppressOpenRef: React.MutableRefObject<boolean>;
  onRemove: () => void;
  onOpen: () => void;
}) {
  const { ref, handleRef, isDragging } = useSortable({
    id: marketId,
    index,
    disabled: editing,
    modifiers: [RestrictToVerticalAxis],
  });
  const action = editing ? (
    <TrashButton
      className="flex h-11 w-8 items-center justify-center text-danger"
      aria-label={removeLabel}
      onClick={onRemove}
      size={18}
    />
  ) : (
    <button
      ref={handleRef}
      type="button"
      className="drag-handle muted flex h-11 w-8 items-center justify-center"
      aria-label={reorderLabel}
    >
      <GripVertical size={18} />
    </button>
  );
  return (
    <div
      ref={ref}
      data-quote-id={marketId}
      className={`card quote-card p-4 ${isDragging ? "is-dragging ring-2 ring-accent" : ""} ${
        editing || !quote ? "" : "cursor-pointer"
      }`}
      onClick={(event) => {
        if (editing || !quote) return;
        if (suppressOpenRef.current) {
          suppressOpenRef.current = false;
          return;
        }
        if ((event.target as HTMLElement).closest("button")) return;
        onOpen();
      }}
    >
      {quote ? (
        <QuoteContent
          quote={quote}
          locale={locale}
          label={label}
          staleLabel={staleLabel}
          marketCategory={marketCategory}
          kindBadge={kindBadge}
          lowLabel={lowLabel}
          highLabel={highLabel}
          action={action}
        />
      ) : loading ? (
        <div className="flex items-start gap-3">
          {action}
          <div className="min-w-0 flex-1">
            <QuotePending
              label={label}
              kindBadge={kindBadge}
              logo={logo}
              lowLabel={lowLabel}
              highLabel={highLabel}
              closed={<MarketClosedBadge id={marketId} category={marketCategory} locale={locale} />}
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            {action}
            <div className="min-w-0">
              <QuoteName label={label} kindBadge={kindBadge} closed={<MarketClosedBadge id={marketId} category={marketCategory} locale={locale} />} />
              <QuoteConnectionStatus label={staleLabel} />
            </div>
          </div>
          <span className="muted text-xs">—</span>
        </div>
      )}
    </div>
  );
}

type QuoteContentProps = {
  marketCategory?: MarketCategoryId;
  kindBadge?: string | null;
  quote: MarketQuote;
  locale: Locale;
  label: string;
  staleLabel: string;
  lowLabel: string;
  highLabel: string;
};

export function MarketQuoteCard({
  onOpen,
  periodReturn,
  quote,
  recommended = false,
  marketId,
  logo,
  loading = false,
  ...props
}: Omit<QuoteContentProps, "quote"> & {
  quote?: MarketQuote;
  recommended?: boolean;
  marketId?: string;
  logo?: string;
  loading?: boolean;
  onOpen: () => void;
  periodReturn?: { label: string; value: number | null };
}) {
  const badge = recommended ? (props.locale === "fa" ? "پیشنهادی" : "Suggested") : undefined;
  return (
    <div className="card quote-card relative p-4" data-quote-id={marketId}>
      {badge ? (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-accent" />
      ) : null}
      {quote ? (
        <QuoteContent {...props} quote={quote} badge={badge} />
      ) : loading ? (
        <QuotePending
          label={props.label}
          badge={badge}
          kindBadge={props.kindBadge}
          logo={logo}
          lowLabel={props.lowLabel}
          highLabel={props.highLabel}
          closed={marketId ? <MarketClosedBadge id={marketId} category={props.marketCategory} locale={props.locale} /> : null}
        />
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <QuoteName label={props.label} badge={badge} kindBadge={props.kindBadge} closed={marketId ? <MarketClosedBadge id={marketId} category={props.marketCategory} locale={props.locale} /> : null} />
            <QuoteConnectionStatus label={props.staleLabel} />
          </div>
          <span className="muted text-xs">—</span>
        </div>
      )}
      {quote && periodReturn ? (
        <p className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2 text-xs">
          <span className="muted">{periodReturn.label}</span>
          <span className={`font-semibold ${periodReturn.value == null ? "text-muted" : periodReturn.value >= 0 ? "text-income" : "text-danger"}`}>
            {periodReturn.value == null ? "—" : formatPercent(periodReturn.value, props.locale)}
          </span>
        </p>
      ) : null}
      {quote ? (
        <button
          type="button"
          aria-label={props.label}
          onClick={onOpen}
          className="absolute inset-0 w-full cursor-pointer rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
      ) : null}
    </div>
  );
}

function QuotePending({
  label,
  badge,
  kindBadge,
  logo,
  lowLabel,
  highLabel,
  closed,
}: {
  label: string;
  badge?: string;
  kindBadge?: string | null;
  logo?: string;
  lowLabel: string;
  highLabel: string;
  closed?: ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {logo ? (
            <AppImage src={logo} size={44} className="h-11 w-11 shrink-0 rounded-full bg-white object-cover" />
          ) : (
            <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
          )}
          <div className="min-w-0">
            <QuoteName label={label} badge={badge} kindBadge={kindBadge} closed={closed} />
          </div>
        </div>
        <div className="shrink-0 space-y-2 text-end">
          <Skeleton className="ms-auto h-4 w-24" />
          <Skeleton className="ms-auto h-3 w-12" />
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="flex min-w-0 flex-nowrap items-center gap-1 rounded-lg bg-bg px-3 py-2 text-xs">
          <span className="muted shrink-0 whitespace-nowrap">{lowLabel}: </span>
          <Skeleton className="h-3 min-w-0 max-w-16 flex-1" />
        </div>
        <div className="flex min-w-0 flex-nowrap items-center gap-1 rounded-lg bg-bg px-3 py-2 text-xs">
          <span className="muted shrink-0 whitespace-nowrap">{highLabel}: </span>
          <Skeleton className="h-3 min-w-0 max-w-16 flex-1" />
        </div>
      </div>
    </div>
  );
}

function QuoteName({ label, badge, kindBadge, closed }: { label: string; badge?: string; kindBadge?: string | null; closed?: ReactNode }) {
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm font-semibold">
      <span className="inline-flex max-w-full min-w-0 items-center gap-1.5">
        <span className="min-w-0 truncate" title={label}>{label}</span>
        <MarketKindBadge label={kindBadge} />
        {closed}
      </span>
      {badge ? (
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-accent px-1.5 py-0.5 text-[10px] leading-4 text-accent-ink">
          <Trophy size={12} aria-hidden="true" />
          {badge}
        </span>
      ) : null}
    </p>
  );
}

function QuoteContent({
  quote,
  locale,
  label,
  staleLabel,
  lowLabel,
  highLabel,
  action,
  badge,
  kindBadge,
  marketCategory,
}: QuoteContentProps & { action?: ReactNode; badge?: string }) {
  const tomanDigits = quoteDigits(quote);
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {action}
          <AppImage
            src={quote.logo}
            size={44}
            className="h-11 w-11 shrink-0 rounded-full bg-white object-cover"
          />
          <div className="min-w-0">
            <QuoteName label={label} badge={badge} kindBadge={kindBadge} closed={<><MarketClosedBadge id={quote.id} category={marketCategory} locale={locale} /><SilverStatusBadge quote={quote} locale={locale} /></>} />
            {quote.stale ? <QuoteConnectionStatus label={staleLabel} /> : null}
          </div>
        </div>
        <div className="shrink-0 text-end">
          <p className="text-sm font-bold tabular-nums">
            {quote.stale && quote.price === 0 ? "—" : <AnimatedNumber
              value={quote.price}
              format={(value) => formatMarketPrice(value, quote.unit, locale, tomanDigits)}
            />}
          </p>
          {quote.changePercent != null ? (
            <p className={`text-xs ${quote.changePercent >= 0 ? "text-income" : "text-danger"}`}>
              {formatPercent(quote.changePercent, locale)}
            </p>
          ) : null}
        </div>
      </div>
      {quote.low != null || quote.high != null ? (
        <div className="mt-3 grid grid-cols-2 gap-2 text-right text-xs">
          <p className="rounded-lg bg-bg px-3 py-2">
            <span className="muted">{lowLabel}: </span>
            {quote.low != null ? formatMarketPrice(quote.low, quote.unit, locale, tomanDigits) : "—"}
          </p>
          <p className="rounded-lg bg-bg px-3 py-2">
            <span className="muted">{highLabel}: </span>
            {quote.high != null ? formatMarketPrice(quote.high, quote.unit, locale, tomanDigits) : "—"}
          </p>
        </div>
      ) : null}
    </>
  );
}

export function QuoteConnectionStatus({ label }: { label: string }) {
  return (
    <span role="status" className="mt-1 inline-flex items-center gap-1 rounded-full bg-bg px-1.5 py-0.5 text-[10px] font-medium text-danger">
      <WifiOff size={12} aria-hidden="true" />
      {label}
    </span>
  );
}
