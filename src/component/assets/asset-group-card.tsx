"use client";

import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import { useSortable } from "@dnd-kit/react/sortable";
import type { ComponentProps, ReactNode } from "react";
import { ChevronDown, GripVertical, Pencil } from "lucide-react";
import { TrashButton } from "@/component/action-icons";
import { AnimatedNumber } from "@/component/animated-number";
import { AssetIcon } from "@/component/asset-icon";
import { TomanAmount } from "@/component/toman-amount";
import { formatAssetQuantity, pnlClass } from "@/utils/assets";
import { formatMarketPrice, formatToman } from "@/utils/format";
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
  expanded,
  onToggle,
  onDeleteGroup,
  editingLotId,
  onEditLot,
  onDeleteLot,
  dragHandle,
}: {
  group: AssetGroup;
  label: string;
  logo?: string;
  catalogItem?: MarketCatalogItem | null;
  locale: Locale;
  dict: Dictionary;
  editing: boolean;
  expanded: boolean;
  onToggle: () => void;
  onDeleteGroup: () => void;
  editingLotId?: string;
  onEditLot: (lot: AssetRecord) => void;
  onDeleteLot: (lot: AssetRecord) => void;
  dragHandle?: ReactNode;
}) {
  const priceUnavailable = group.lots.some((lot) => lot.priceUnavailable);
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-2 p-4">
        <div className="flex min-w-0 items-center gap-2">
          {dragHandle}
          <AssetIcon type={group.type} logo={logo} />
          <div>
            <p className="text-xs font-semibold">{label}</p>
            <p className="muted text-[11px] leading-4">
              {formatAssetQuantity(group.type, group.quantity, locale, dict, catalogItem)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {priceUnavailable ? (
            <p className="text-end text-[11px] font-medium leading-4 text-danger">
              {dict.assetPriceUnavailable}
            </p>
          ) : (
            <p className="text-end text-xs font-semibold">
              <AnimatedNumber
                value={group.liveValue}
                format={(value) => formatToman(value, locale)}
              />
            </p>
          )}
          {editing ? (
            <TrashButton
              onClick={onDeleteGroup}
              className="text-danger"
              aria-label={dict.delete}
              size={16}
            />
          ) : (
            <button
              type="button"
              onClick={onToggle}
              className="muted"
              aria-expanded={expanded}
              aria-label={dict.purchases}
            >
              <ChevronDown
                size={18}
                className={`transition-transform duration-300 ${
                  expanded ? "rotate-180" : ""
                }`}
              />
            </button>
          )}
        </div>
      </div>
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          expanded && !editing ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div
          className="overflow-hidden"
          inert={!expanded || editing ? true : undefined}
        >
          <div className="space-y-3 border-t border-line px-4 py-3">
            {group.type !== "cash" && !priceUnavailable ? (
              group.pnl != null ? (
                <p className={`text-xs font-semibold ${pnlClass(group.pnl)}`}>
                  {group.pnl >= 0 ? dict.profit : dict.loss}:{" "}
                  <TomanAmount
                    value={Math.abs(group.pnl)}
                    locale={locale}
                    dict={dict}
                  />
                </p>
              ) : (
                <p className="muted text-xs">{dict.noBuyPrice}</p>
              )
            ) : null}
            <div className="space-y-2">
              {group.lots.map((lot) => (
                <AssetLotRow
                  key={lot.id}
                  lot={lot}
                  catalogItem={catalogItem}
                  locale={locale}
                  dict={dict}
                  editOpen={editingLotId === lot.id}
                  onEdit={() => onEditLot(lot)}
                  onDelete={() => onDeleteLot(lot)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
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
        <p className={`text-end text-[11px] font-semibold ${lot.priceUnavailable ? "text-danger" : ""}`}>
          {lot.priceUnavailable ? dict.assetPriceUnavailable : (
            <TomanAmount value={lot.liveValue} locale={locale} dict={dict} />
          )}
        </p>
        {lot.type !== "cash" ? (
          <>
            <p className="muted min-w-0 whitespace-nowrap text-[10px] leading-4">
              {lot.buyPrice != null ? (
                lot.buyCurrency === "usd" ? (
                  `${dict.buyPriceLabel}: ${formatMarketPrice(lot.buyPrice, "usd", locale)}`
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
