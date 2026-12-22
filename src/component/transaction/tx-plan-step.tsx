"use client";

import { ProviderIcon } from "@/component/provider-icon";
import { plansForProvider, PROVIDER_META } from "@/utils/installments";
import { PLAN_LABEL } from "@/utils/transaction-steps";
import type { InstallmentPlanType, InstallmentProvider } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export function TxPlanStep({
  provider,
  planType,
  dict,
  onPick,
}: {
  provider: InstallmentProvider;
  planType: InstallmentPlanType | null;
  dict: Dictionary;
  onPick: (plan: InstallmentPlanType) => void;
}) {
  return (
    <div className="space-y-2">
      {plansForProvider(provider).map((item) => {
        const selected = item === planType;
        const meta = PROVIDER_META[provider];
        return (
          <button
            key={item}
            type="button"
            className="flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-start"
            style={
              selected
                ? {
                    borderColor: meta.color,
                    backgroundColor: meta.color,
                    color: meta.ink,
                  }
                : {
                    borderColor: `${meta.color}55`,
                    backgroundColor: `${meta.color}12`,
                  }
            }
            onClick={() => onPick(item)}
          >
            <ProviderIcon provider={provider} size={40} />
            <span className="font-semibold">{dict[PLAN_LABEL[item]]}</span>
          </button>
        );
      })}
    </div>
  );
}
