"use client";

import { FormEvent } from "react";
import { AssetFormFields } from "@/component/assets/asset-form-fields";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { MarketUnit, MarketCategoryId } from "@/model/market";

export function AssetEditDrawer({
  visible,
  pending,
  type,
  label,
  logo,
  unit,
  category,
  quantity,
  accountName,
  buyPrice,
  error,
  locale,
  dict,
  onClose,
  onQuantity,
  onAccountName,
  onBuyPrice,
  onSubmit,
}: {
  visible: boolean;
  pending: boolean;
  type: string;
  label: string;
  logo?: string;
  unit?: MarketUnit | null;
  category?: MarketCategoryId;
  quantity: string;
  accountName: string;
  buyPrice: string;
  error: string;
  locale: Locale;
  dict: Dictionary;
  onClose: () => void;
  onQuantity: (value: string) => void;
  onAccountName: (value: string) => void;
  onBuyPrice: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        disabled={pending}
        onClick={onClose}
      />
      <div
        className={`relative w-full max-w-[430px] rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <p className="mb-4 text-lg font-bold">{dict.editAsset}</p>
        <AssetFormFields
          pending={pending}
          type={type}
          label={label}
          logo={logo}
          unit={unit}
          category={category}
          quantity={quantity}
          accountName={accountName}
          buyPrice={buyPrice}
          error={error}
          locale={locale}
          dict={dict}
          onQuantity={onQuantity}
          onAccountName={onAccountName}
          onBuyPrice={onBuyPrice}
          onSubmit={onSubmit}
        />
      </div>
    </div>
  );
}
