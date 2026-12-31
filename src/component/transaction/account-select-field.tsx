"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Landmark, Plus } from "lucide-react";
import { BankLogo } from "@/component/bank-accounts/bank-logo";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import { BANK_BALANCE_MASK, formatBankBalance } from "@/utils/bank-accounts";
import { bankBrandLabel } from "@/utils/bank-brands";

export function AccountSelectField({
  accounts,
  value,
  locale,
  dict,
  hideBalances,
  excludeId,
  allowNone = true,
  disabled = false,
  label,
  onChange,
  onAdd,
}: {
  accounts: BankAccountRecord[];
  value: string | null;
  locale: Locale;
  dict: Dictionary;
  hideBalances: boolean;
  excludeId?: string | null;
  allowNone?: boolean;
  disabled?: boolean;
  label: string;
  onChange: (accountId: string | null) => void;
  onAdd?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = accounts.find((account) => account.id === value) ?? null;
  const visible = accounts.filter((account) => account.id !== excludeId);

  const sheet = open ? (
    <div className="fixed inset-0 z-[70] flex items-end justify-center">
      <button type="button" className="absolute inset-0 bg-black/35" aria-label={dict.cancel} onClick={() => setOpen(false)} />
      <div className="relative max-h-[80dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <p className="mb-3 text-lg font-bold">{dict.pickAccount}</p>
        <div className="space-y-2">
          {allowNone ? (
            <button
              type="button"
              aria-pressed={value == null}
              onClick={() => {
                onChange(null);
                setOpen(false);
              }}
              className={`flex w-full items-center rounded-2xl border px-3 py-3 text-start font-semibold ${
                value == null ? "accent-btn border-transparent" : "border-line bg-bg"
              }`}
            >
              {dict.unspecifiedAccount}
            </button>
          ) : null}
          {visible.map((account) => {
            const active = account.id === value;
            return (
              <button
                type="button"
                key={account.id}
                aria-pressed={active}
                onClick={() => {
                  onChange(account.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-3 py-3 text-start ${
                  active ? "accent-btn border-transparent" : "border-line bg-bg"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <BankLogo slug={account.bankSlug} size={28} />
                  <span className="truncate font-semibold">{account.name}</span>
                </span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${active ? "bg-black/10" : "bg-card"}`}>
                  {bankBrandLabel(account.bankSlug, locale)}
                  {" · "}
                  {hideBalances ? BANK_BALANCE_MASK : formatBankBalance(account.balance, locale)}
                </span>
              </button>
            );
          })}
          {onAdd ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onAdd();
              }}
              className="flex w-full items-center gap-2 rounded-2xl border border-dashed border-line bg-bg px-3 py-3 font-semibold"
            >
              <Plus size={16} />
              {dict.addAccountQuick}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-sm muted">
        <Landmark size={16} />
        {label}
      </p>
      <button
        type="button"
        disabled={disabled}
        className="flex w-full items-center justify-between gap-2 rounded-2xl border border-line bg-bg px-3 py-3 disabled:opacity-60"
        onClick={() => {
          if (!disabled) setOpen(true);
        }}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected ? <BankLogo slug={selected.bankSlug} size={22} /> : null}
          <span className="min-w-0 truncate text-start text-sm font-semibold">
            {selected ? selected.name : dict.unspecifiedAccount}
          </span>
        </span>
        {selected ? (
          <span className="shrink-0 rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold tabular-nums">
            {bankBrandLabel(selected.bankSlug, locale)}
            {" · "}
            {hideBalances ? BANK_BALANCE_MASK : formatBankBalance(selected.balance, locale)}
          </span>
        ) : null}
      </button>
      {open && typeof document !== "undefined" ? createPortal(sheet, document.body) : null}
    </div>
  );
}
