"use client";

import { BankLogo } from "@/component/bank-accounts/bank-logo";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import { BANK_BALANCE_MASK, formatBankBalance } from "@/utils/bank-accounts";
import { bankBrandLabel } from "@/utils/bank-brands";

export function PaymentAccountDrawer({
  visible,
  accounts,
  locale,
  dict,
  hideBalances,
  pending,
  onClose,
  onPick,
}: {
  visible: boolean;
  accounts: BankAccountRecord[];
  locale: Locale;
  dict: Dictionary;
  hideBalances: boolean;
  pending: boolean;
  onClose: () => void;
  onPick: (accountId: string | null) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
        aria-label={dict.cancel}
        onClick={onClose}
      />
      <div
        className={`relative max-h-[80dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 transition-transform duration-300 ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <p className="mb-3 text-lg font-bold">{dict.payFromAccount}</p>
        <div className="space-y-2">
          {accounts.map((account) => (
            <button
              type="button"
              key={account.id}
              disabled={pending}
              onClick={() => onPick(account.id)}
              className="flex w-full items-center justify-between gap-2 rounded-2xl border border-line bg-bg px-3 py-3 text-start disabled:opacity-50"
            >
              <span className="flex min-w-0 items-center gap-2">
                <BankLogo slug={account.bankSlug} size={28} />
                <span className="truncate font-semibold">{account.name}</span>
              </span>
              <span className="shrink-0 rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold tabular-nums">
                {bankBrandLabel(account.bankSlug, locale)}
                {" · "}
                {hideBalances ? BANK_BALANCE_MASK : formatBankBalance(account.balance, locale)}
              </span>
            </button>
          ))}
          {accounts.length === 0 ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => onPick(null)}
              className="flex w-full items-center rounded-2xl border border-line bg-bg px-3 py-3 text-start font-semibold disabled:opacity-50"
            >
              {dict.unspecifiedAccount}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
