"use client";

import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import { useSortable } from "@dnd-kit/react/sortable";
import type { ComponentProps, ReactNode } from "react";
import { GripVertical, Pencil, X } from "lucide-react";
import { TrashButton } from "@/component/action-icons";
import { AnimatedNumber } from "@/component/animated-number";
import { AssetIcon } from "@/component/asset-icon";
import { TomanAmount } from "@/component/toman-amount";
import { currencyCode } from "@/utils/currencies";
import { cashAccountName, formatAssetQuantity, pnlClass } from "@/utils/assets";
import { marketKindBadge } from "@/utils/market-catalog";
import { MarketKindBadge } from "@/component/markets/market-kind-badge";
import { formatMarketPrice, formatToman } from "@/utils/format";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";
import type { AssetGroup } from "@/model/asset";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { MarketCatalogItem } from "@/model/market";
import type { AssetRecord } from "@/model/query";

export function SortableAssetGroupCard({
  index,
  reorderable,
  ...props
}: ComponentProps<typeof AssetGroupCard> & { index: number; reorderable: boolean }) {
  const canReorder = reorderable && !props.editing;
  const { ref, handleRef, isDragging } = useSortable({
    id: props.group.type,
    index,
    disabled: !canReorder,
    modifiers: [RestrictToVerticalAxis],
  });

  return (
    <div ref={canReorder ? ref : undefined} className={`quote-card ${isDragging ? "is-dragging rounded-2xl ring-2 ring-accent" : ""}`}>
      <AssetGroupCard {...props} dragHandle={canReorder ? (
        <button
          ref={handleRef}
          type="button"
          className="drag-handle muted flex h-10 w-7 shrink-0 items-center justify-center"
          aria-label={`${props.dict.reorder} ${props.label}`}
        >
          <GripVertical size={18} />
        </button>
      ) : undefined} />
    </div>
  );
}

export function AssetGroupCard({
  group,
  label,
  logo,
  catalogItem,
  locale,
  dict,
  editing,
  onOpen,
  onDeleteGroup,
  dragHandle,
}: {
  group: AssetGroup;
  label: string;
  logo?: string;
  catalogItem?: MarketCatalogItem | null;
  locale: Locale;
  dict: Dictionary;
  editing: boolean;
  onOpen: () => void;
  onDeleteGroup: () => void;
  dragHandle?: ReactNode;
}) {
  const priceUnavailable = group.lots.some((lot) => lot.priceUnavailable);
  const content = (
    <>
      <div className="flex min-w-0 items-center gap-2">
        <AssetIcon type={group.type} logo={logo} />
        <div className="min-w-0">
          <p className="flex min-w-0 flex-wrap items-center gap-1 text-xs font-semibold">
            <span className="min-w-0 truncate">{label}</span>
            <MarketKindBadge label={marketKindBadge(catalogItem ?? undefined, locale)} />
          </p>
          <p className="mt-1 muted text-xs leading-4">
            {formatAssetQuantity(group.type, group.quantity, locale, dict, catalogItem)}
          </p>
        </div>
      </div>
      {priceUnavailable ? (
        <p className="text-end text-[11px] font-medium leading-4 text-danger">
          {dict.assetPriceUnavailable}
        </p>
      ) : (
        <p className="shrink-0 text-end text-sm font-bold tabular-nums">
          <AnimatedNumber value={group.liveValue} format={(value) => formatToman(value, locale)} />
        </p>
      )}
    </>
  );

  return (
    <div className="card flex items-center gap-1">
      {dragHandle ? <div className="ps-2">{dragHandle}</div> : null}
      {editing ? (
        <>
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2 p-4">{content}</div>
          <div className="pe-4">
            <TrashButton onClick={onDeleteGroup} className="text-danger" aria-label={dict.delete} size={16} />
          </div>
        </>
      ) : (
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-[inherit] p-4 text-start focus-visible:outline-2 focus-visible:outline-accent"
          aria-haspopup="dialog"
          aria-label={`${label} · ${dict.purchases}`}
          onClick={onOpen}
        >
          {content}
        </button>
      )}
    </div>
  );
}

export function AssetGroupDetailDrawer({
  group,
  label,
  logo,
  catalogItem,
  locale,
  dict,
  visible,
  covered,
  editingLotId,
  onClose,
  onEditLot,
  onDeleteLot,
}: {
  group: AssetGroup;
  label: string;
  logo?: string;
  catalogItem?: MarketCatalogItem | null;
  locale: Locale;
  dict: Dictionary;
  visible: boolean;
  covered?: boolean;
  editingLotId?: string;
  onClose: () => void;
  onEditLot: (lot: AssetRecord) => void;
  onDeleteLot: (lot: AssetRecord) => void;
}) {
  useLockAppScroll();
  const priceUnavailable = group.lots.some((lot) => lot.priceUnavailable);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center" inert={covered || !visible ? true : undefined}>
      <button type="button" aria-label={dict.cancel} onClick={onClose}
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`} />
      <section
        role="dialog"
        aria-modal={!covered}
        aria-labelledby="asset-group-detail-title"
        className={`relative max-h-[82dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${visible ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4 flex items-center gap-3 border-b border-line pb-4">
          <AssetIcon type={group.type} logo={logo} />
          <div className="min-w-0 flex-1">
            <h2 id="asset-group-detail-title" className="text-base font-bold">{label}</h2>
            <p className="muted text-xs">{dict.purchases} · {formatAssetQuantity(group.type, group.quantity, locale, dict, catalogItem)}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={dict.cancel} className="muted flex h-9 w-9 items-center justify-center">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <p className={`mb-3 text-lg font-bold tabular-nums ${priceUnavailable ? "text-danger" : ""}`}>
          {priceUnavailable ? dict.assetPriceUnavailable : <TomanAmount value={group.liveValue} locale={locale} dict={dict} />}
        </p>
        {group.type !== "cash" && !priceUnavailable ? (
          group.pnl != null ? (
            <p className={`mb-3 text-xs font-semibold ${pnlClass(group.pnl)}`}>
              {group.pnl >= 0 ? dict.profit : dict.loss}:{" "}
              <TomanAmount value={Math.abs(group.pnl)} locale={locale} dict={dict} />
            </p>
          ) : <p className="muted mb-3 text-xs">{dict.noBuyPrice}</p>
        ) : null}
        <div className="space-y-2">
          {group.lots.map((lot) => (
            <AssetLotRow key={lot.id} lot={lot} catalogItem={catalogItem} locale={locale} dict={dict}
              editOpen={editingLotId === lot.id} onEdit={() => onEditLot(lot)} onDelete={() => onDeleteLot(lot)} />
          ))}
        </div>
      </section>
    </div>
  );
}

function AssetLotRow({
  lot,
  catalogItem,
  locale,
  dict,
  editOpen,
  onEdit,
  onDelete,
}: {
  lot: AssetRecord;
  catalogItem?: MarketCatalogItem | null;
  locale: Locale;
  dict: Dictionary;
  editOpen: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-bg px-3 py-3">
      <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-1">
        <p className="whitespace-nowrap text-xs font-medium">
          {formatAssetQuantity(lot.type, lot.quantity, locale, dict, catalogItem)}
        </p>
        <p className={`text-end text-xs font-semibold ${lot.priceUnavailable ? "text-danger" : ""}`}>
          {lot.priceUnavailable ? dict.assetPriceUnavailable : (
            <TomanAmount value={lot.liveValue} locale={locale} dict={dict} />
          )}
        </p>
        {lot.type === "cash" && cashAccountName(lot.name) ? (
          <p className="col-span-2 break-words text-xs font-medium" dir="auto">{cashAccountName(lot.name)}</p>
        ) : null}
        {lot.type !== "cash" ? (
          <>
            <p className="muted min-w-0 whitespace-nowrap text-[10px] leading-4">
              {lot.buyPrice != null ? (
                (lot.buyCurrency === "usd" || currencyCode(lot.type)) ? (
                  `${dict.buyPriceLabel}: ${formatMarketPrice(lot.buyPrice, lot.buyCurrency === "usd" ? "usd" : "toman", locale, 3)}`
                ) : (
                  <span className="inline-flex items-baseline gap-1">
                    <span>{dict.buyPriceLabel}:</span>
                    <TomanAmount
                      value={lot.buyPrice}
                      locale={locale}
                      dict={dict}
                    />
                  </span>
                )
              ) : (
                dict.noBuyPrice
              )}
            </p>
            <p
              className={`min-w-0 text-end text-[10px] font-semibold leading-4 ${
                lot.pnl != null ? pnlClass(lot.pnl) : "muted"
              }`}
            >
              {!lot.priceUnavailable && lot.pnl != null ? (
                <span className="inline-flex items-baseline justify-end gap-1 whitespace-nowrap">
                  <span>{lot.pnl >= 0 ? dict.profit : dict.loss}:</span>
                  <TomanAmount
                    value={Math.abs(lot.pnl)}
                    locale={locale}
                    dict={dict}
                  />
                </span>
              ) : (
                "—"
              )}
            </p>
          </>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          className="card accent-toggle flex h-8 w-8 items-center justify-center transition-colors"
          aria-label={dict.editAsset}
          aria-expanded={editOpen}
          onClick={onEdit}
        >
          <Pencil size={14} />
        </button>
        <TrashButton
          className="card flex h-8 w-8 items-center justify-center text-danger"
          aria-label={dict.delete}
          onClick={onDelete}
          size={14}
        />
      </div>
    </div>
  );
}
