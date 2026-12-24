"use client";

import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical } from "lucide-react";
import type { ReactNode } from "react";
import { TrashButton } from "@/component/action-icons";
import { AnimatedNumber } from "@/component/animated-number";
import { AppImage } from "@/component/app-image";
import { formatMarketPrice, formatPercent } from "@/utils/format";
import { quoteDigits } from "@/utils/market-watchlist";
import type { Locale } from "@/model/constants";
import type { MarketQuote } from "@/model/market";

export function QuoteRow({
  quote,
  index,
  locale,
  label,
  staleLabel,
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
  quote: MarketQuote;
  locale: Locale;
  label: string;
  staleLabel: string;
  lowLabel: string;
  highLabel: string;
};

export function MarketQuoteCard(
  { onOpen, periodReturn, ...props }: QuoteContentProps & {
    onOpen: () => void;
    periodReturn?: { label: string; value: number | null };
  },
) {
  return (
    <div className="card quote-card relative p-4">
      <QuoteContent {...props} />
      {periodReturn ? (
        <p className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2 text-xs">
          <span className="muted">{periodReturn.label}</span>
          <span className={`font-semibold ${periodReturn.value == null ? "text-muted" : periodReturn.value >= 0 ? "text-income" : "text-danger"}`}>
            {periodReturn.value == null ? "—" : formatPercent(periodReturn.value, props.locale)}
          </span>
        </p>
      ) : null}
      <button
        type="button"
        aria-label={props.label}
        onClick={onOpen}
        className="absolute inset-0 w-full cursor-pointer rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      />
    </div>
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
}: QuoteContentProps & { action?: ReactNode }) {
  const tomanDigits = quoteDigits(quote);
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {action}
          <AppImage
            src={quote.logo}
            size={44}
            className="h-11 w-11 rounded-full bg-white object-cover"
          />
          <div>
            <p className="text-sm font-semibold">{label}</p>
            {quote.stale ? <p className="text-xs text-danger">{staleLabel}</p> : null}
          </div>
        </div>
        <div className="text-end">
          <p className="text-sm font-bold tabular-nums">
            <AnimatedNumber
              value={quote.price}
              format={(value) => formatMarketPrice(value, quote.unit, locale, tomanDigits)}
            />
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
