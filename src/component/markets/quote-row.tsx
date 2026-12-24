"use client";

import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical, Trophy, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { MarketClosedBadge } from "@/component/markets/market-session-info";
import { TrashButton } from "@/component/action-icons";
import { AnimatedNumber } from "@/component/animated-number";
import { AppImage } from "@/component/app-image";
import { formatMarketPrice, formatPercent } from "@/utils/format";
import { quoteDigits } from "@/utils/market-watchlist";
import type { Locale } from "@/model/constants";
import type { MarketCategoryId, MarketQuote } from "@/model/market";

export function QuoteRow({
  quote,
  index,
  locale,
  label,
  staleLabel,
  marketCategory,
  lowLabel,
  highLabel,
  reorderLabel,
  removeLabel,
  editing,
  suppressOpenRef,
  onRemove,
  onOpen,
}: {
  quote: MarketQuote;
  index: number;
  locale: Locale;
  label: string;
  staleLabel: string;
  marketCategory?: MarketCategoryId;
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
    id: quote.id,
    index,
    disabled: editing,
    modifiers: [RestrictToVerticalAxis],
  });
  return (
    <div
      ref={ref}
      data-quote-id={quote.id}
      className={`card quote-card p-4 ${isDragging ? "is-dragging ring-2 ring-accent" : ""} ${
        editing ? "" : "cursor-pointer"
      }`}
      onClick={(event) => {
        if (editing) return;
        if (suppressOpenRef.current) {
          suppressOpenRef.current = false;
          return;
        }
        if ((event.target as HTMLElement).closest("button")) return;
        onOpen();
      }}
    >
      <QuoteContent
        quote={quote}
        locale={locale}
        label={label}
        staleLabel={staleLabel}
        marketCategory={marketCategory}
        lowLabel={lowLabel}
        highLabel={highLabel}
        action={editing ? (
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
        )}
      />
    </div>
  );
}

type QuoteContentProps = {
  marketCategory?: MarketCategoryId;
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
  ...props
}: Omit<QuoteContentProps, "quote"> & {
  quote?: MarketQuote;
  recommended?: boolean;
  marketId?: string;
  onOpen: () => void;
  periodReturn?: { label: string; value: number | null };
}) {
  const badge = recommended ? (props.locale === "fa" ? "پیشنهادی" : "Suggested") : undefined;
  return (
    <div className="card quote-card relative p-4">
      {badge ? (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-accent" />
      ) : null}
      {quote ? (
        <QuoteContent {...props} quote={quote} badge={badge} />
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <QuoteName label={props.label} badge={badge} closed={marketId ? <MarketClosedBadge id={marketId} category={props.marketCategory} locale={props.locale} /> : null} />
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

function QuoteName({ label, badge, closed }: { label: string; badge?: string; closed?: ReactNode }) {
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm font-semibold">
      <span className="inline-flex max-w-full min-w-0 items-center gap-1.5">
        <span className="min-w-0 truncate" title={label}>{label}</span>{closed}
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
            <QuoteName label={label} badge={badge} closed={<MarketClosedBadge id={quote.id} category={marketCategory} locale={locale} />} />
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
