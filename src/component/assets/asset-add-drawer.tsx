"use client";

import { FormEvent, useLayoutEffect, useRef, useState } from "react";
import { AssetIcon } from "@/component/asset-icon";
import { AssetFormFields } from "@/component/assets/asset-form-fields";
import { BackButton } from "@/component/back-button";
import { categoryLabel } from "@/utils/assets";
import { ASSET_CATEGORIES } from "@/utils/constants";
import type { AssetCategoryId, AssetType, Locale } from "@/model/constants";

import type { Dictionary } from "@/model/i18n";

export function AssetAddDrawer({
  visible,
  adding,
  addStep,
  addTitle,
  category,
  categoryTypes,
  type,
  quantity,
  buyPrice,
  error,
  locale,
  dict,
  rtl,
  onClose,
  onBack,
  onPickCategory,
  onPickType,
  onQuantity,
  onBuyPrice,
  onSubmit,
}: {
  visible: boolean;
  adding: boolean;
  addStep: number;
  addTitle: string;
  category: AssetCategoryId | null;
  categoryTypes: readonly AssetType[];
  type: AssetType;
  quantity: string;
  buyPrice: string;
  error: string;
  locale: Locale;
  dict: Dictionary;
  rtl: boolean;
  onClose: () => void;
  onBack: () => void;
  onPickCategory: (id: AssetCategoryId) => void;
  onPickType: (type: AssetType) => void;
  onQuantity: (value: string) => void;
  onBuyPrice: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
}) {
  const addStepRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const [addHeight, setAddHeight] = useState<number>();

  useLayoutEffect(() => {
    if (!adding) return;
    const node = addStepRefs.current[addStep];
    if (!node) return;
    const update = () => setAddHeight(node.scrollHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [adding, addStep, category, type, quantity, buyPrice, error, locale]);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        onClick={onClose}
      />
      <div
        className={`relative w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4 flex items-center gap-3">
          {addStep > 0 ? <BackButton onClick={onBack} /> : null}
          <div>
            <p className="text-lg font-bold">{dict.addAsset}</p>
            <p className="muted text-sm">{addTitle}</p>
          </div>
        </div>
        <div
          className="overflow-hidden transition-[height] duration-300 ease-out"
          style={{ height: addHeight }}
        >
          <div
            className="flex transition-transform duration-300 ease-out"
            style={{
              alignItems: "flex-start",
              transform: `translateX(${rtl ? addStep * 100 : -addStep * 100}%)`,
            }}
          >
            <div
              ref={(node) => {
                addStepRefs.current[0] = node;
              }}
              className="w-full shrink-0 space-y-2"
            >
              {ASSET_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="flex w-full items-center rounded-2xl border border-line bg-bg px-4 py-3 text-start"
                  onClick={() => onPickCategory(item.id)}
                >
                  <span className="font-semibold">{categoryLabel(item.id, dict)}</span>
                </button>
              ))}
            </div>
            <div
              ref={(node) => {
                addStepRefs.current[1] = node;
              }}
              className="w-full shrink-0 space-y-2"
            >
              {categoryTypes.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="flex w-full items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-3 text-start"
                  onClick={() => onPickType(item)}
                >
                  <AssetIcon type={item} size={40} />
                  <span className="font-semibold">{dict[item]}</span>
                </button>
              ))}
            </div>
            <div
              ref={(node) => {
                addStepRefs.current[2] = node;
              }}
              className="w-full shrink-0"
            >
              <AssetFormFields
                type={type}
                quantity={quantity}
                buyPrice={buyPrice}
                error={error}
                locale={locale}
                dict={dict}
                onQuantity={onQuantity}
                onBuyPrice={onBuyPrice}
                onSubmit={onSubmit}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
