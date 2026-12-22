"use client";

import { ProviderIcon } from "@/component/provider-icon";
import { INSTALLMENT_PROVIDERS } from "@/utils/constants";
import { PROVIDER_META } from "@/utils/installments";
import type { InstallmentProvider } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export function TxProviderStep({
  dict,
  onPick,
}: {
  dict: Dictionary;
  onPick: (provider: InstallmentProvider) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {INSTALLMENT_PROVIDERS.map((item) => {
        const meta = PROVIDER_META[item];
        return (
          <button
            key={item}
            type="button"
            className="flex flex-col items-center gap-3 rounded-2xl border px-3 py-5"
            style={{
              borderColor: meta.color,
              backgroundColor: `${meta.color}18`,
            }}
            onClick={() => onPick(item)}
          >
            <ProviderIcon provider={item} size={48} />
            <span className="font-semibold" style={{ color: meta.color }}>
              {dict[item]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
