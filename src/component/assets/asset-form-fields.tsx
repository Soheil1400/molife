"use client";

import { FormEvent } from "react";
import { AssetIcon } from "@/component/asset-icon";
import { Field } from "@/component/field";
import { assetBuyCurrency } from "@/utils/asset-math";
import { formatInputAmount, formatInputDecimal } from "@/utils/format";
import type { AssetType, Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export function AssetFormFields({
  type,
  quantity,
  buyPrice,
  error,
  locale,
  dict,
  onQuantity,
  onBuyPrice,
  onSubmit,
}: {
  type: AssetType;
  quantity: string;
  buyPrice: string;
  error: string;
  locale: Locale;
  dict: Dictionary;
  onQuantity: (value: string) => void;
  onBuyPrice: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
}) {
  const buyCurrency = assetBuyCurrency(type);
  const quantityLabel = type === "cash" ? dict.amount : dict.quantity;
  const buyPriceLabel =
    buyCurrency === "usd" ? dict.buyPriceUsd : buyCurrency === "toman" ? dict.buyPriceToman : "";

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="flex items-center gap-3">
        <AssetIcon type={type} />
        <p className="font-semibold">{dict[type]}</p>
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
      <button className="accent-btn w-full rounded-lg py-3 font-semibold">{dict.save}</button>
    </form>
  );
}
