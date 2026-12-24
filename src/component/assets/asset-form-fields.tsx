"use client";

import { FormEvent } from "react";
import { AssetActionButton } from "@/component/assets/asset-action-button";
import { AssetIcon } from "@/component/asset-icon";
import { Field } from "@/component/field";
import { assetBuyCurrency } from "@/utils/asset-math";
import { formatInputAmount, formatInputDecimal } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { MarketUnit } from "@/model/market";

export function AssetFormFields({
  type,
  formId,
  pending = false,
  label,
  logo,
  unit,
  quantity,
  buyPrice,
  error,
  locale,
  dict,
  onQuantity,
  onBuyPrice,
  onSubmit,
}: {
  type: string;
  formId?: string;
  pending?: boolean;
  label: string;
  logo?: string;
  unit?: MarketUnit | null;
  quantity: string;
  buyPrice: string;
  error: string;
  locale: Locale;
  dict: Dictionary;
  onQuantity: (value: string) => void;
  onBuyPrice: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
}) {
  const buyCurrency = assetBuyCurrency(type, unit);
  const quantityLabel = type === "cash" ? dict.amount : dict.quantity;
  const buyPriceLabel =
    buyCurrency === "usd" ? dict.buyPriceUsd : buyCurrency === "toman" ? dict.buyPriceToman : "";

  return (
    <form id={formId} className="space-y-4" onSubmit={onSubmit}>
      <div className="flex items-center gap-3">
        <AssetIcon type={type} logo={logo} />
        <p className="font-semibold">{label}</p>
      </div>
      <Field
        label={quantityLabel}
        value={quantity}
        inputMode={type === "cash" ? "numeric" : "decimal"}
        onChange={(value) =>
          onQuantity(
            type === "cash"
              ? formatInputAmount(value, locale)
              : formatInputDecimal(value, locale),
          )
        }
      />
      {buyCurrency ? (
        <Field
          label={buyPriceLabel}
          value={buyPrice}
          inputMode={buyCurrency === "usd" ? "decimal" : "numeric"}
          onChange={(value) =>
            onBuyPrice(
              buyCurrency === "usd"
                ? formatInputDecimal(value, locale)
                : formatInputAmount(value, locale),
            )
          }
        />
      ) : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {!formId ? (
        <AssetActionButton type="submit" pending={pending} className="accent-btn w-full rounded-lg py-3 font-semibold">
          {dict.save}
        </AssetActionButton>
      ) : null}
    </form>
  );
}
