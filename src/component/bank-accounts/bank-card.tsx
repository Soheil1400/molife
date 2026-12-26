"use client";

import { Star } from "lucide-react";
import { BankLogo } from "@/component/bank-accounts/bank-logo";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import { BANK_BALANCE_MASK, formatBankBalance } from "@/utils/bank-accounts";
import { bankBrandLabel } from "@/utils/bank-brands";
import { toLocaleDigits } from "@/utils/format";

export function BankCard({
  account,
  locale,
  dict,
  hidden,
  onOpen,
}: {
  account: BankAccountRecord;
  locale: Locale;
  dict: Dictionary;
  hidden: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="card relative w-full p-4 text-start"
      aria-label={`${dict.editBankAccount} ${account.name}`}
    >
      {account.isDefault ? (
        <>
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-accent" />
          <span className="absolute -top-2 end-3 inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold leading-4 text-accent-ink">
            <Star size={11} fill="currentColor" aria-hidden="true" />
            {dict.defaultAccount}
          </span>
        </>
      ) : null}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <BankLogo slug={account.bankSlug} size={44} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{account.name}</p>
            <p className="muted mt-0.5 truncate text-xs">
              {bankBrandLabel(account.bankSlug, locale)}
              {account.lastFourDigits ? ` · ${toLocaleDigits(account.lastFourDigits, locale)}` : ""}
            </p>
          </div>
        </div>
        <p className="shrink-0 text-sm font-bold tabular-nums">
          {hidden ? BANK_BALANCE_MASK : formatBankBalance(account.balance, locale)}
          <span className="ms-1 text-[10px] font-medium opacity-80">{dict.tomanUnit}</span>
        </p>
      </div>
    </button>
  );
}
