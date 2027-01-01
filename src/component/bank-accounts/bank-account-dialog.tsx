"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { BankLogo } from "@/component/bank-accounts/bank-logo";
import { Field } from "@/component/field";
import { useApp } from "@/component/providers";
import type { BankAccountInput, BankAccountRecord } from "@/model/bank-account";
import { tomanAmountHint } from "@/utils/amount-words";
import { formatBankBalance, formatBankBalanceInput, parseBalanceDigits, parseLastFourDigits } from "@/utils/bank-accounts";
import { useLoanCatalog } from "@/utils/use-loan-catalog";
import { BANKS } from "@/utils/bank-brands";
import { toLatinDigits } from "@/utils/format";

export function BankAccountDialog({
  title,
  pending,
  onClose,
  onDelete,
  error,
  children,
}: {
  title: string;
  pending: boolean;
  onClose: () => void;
  onDelete?: () => void;
  error?: string | null;
  children: ReactNode;
}) {
  const { dict } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
      className="fixed inset-x-0 bottom-0 top-auto mx-auto my-0 max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pt-3 pb-6 text-ink backdrop:bg-black/35"
    >
      <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
      <div className="relative mb-4 min-h-11">
        {onDelete && !confirmDelete ? (
          <button
            type="button"
            className="card absolute left-0 top-0 flex h-11 w-11 items-center justify-center text-danger"
            aria-label={dict.deleteBankAccount}
            disabled={pending}
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 size={18} />
          </button>
        ) : null}
        <h2 className="px-12 text-center text-lg font-bold">{confirmDelete ? dict.deleteBankAccount : title}</h2>
      </div>
      {confirmDelete ? (
        <div>
          <p className="mb-4 text-sm">{dict.confirmDeleteBankAccount}</p>
          {error ? <p className="mb-4 text-sm text-danger">{error}</p> : null}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="rounded-2xl border border-line py-3 text-sm font-semibold" disabled={pending} onClick={() => setConfirmDelete(false)}>
              {dict.cancel}
            </button>
            <button
              type="button"
              className="rounded-2xl bg-danger py-3 text-sm font-semibold text-white"
              disabled={pending}
              onClick={onDelete}
            >
              {dict.deleteBankAccount}
            </button>
          </div>
        </div>
      ) : children}
    </dialog>
  );
}

export function BankAccountForm({
  record,
  pending,
  error,
  submitLabel,
  onSubmit,
  onClose,
}: {
  record?: BankAccountRecord;
  pending: boolean;
  error: string | null;
  submitLabel: string;
  onSubmit: (input: BankAccountInput) => void;
  onClose: () => void;
}) {
  const { dict, locale } = useApp();
  const catalog = useLoanCatalog();
  const bankChoices = catalog.data?.accountBankSlugs
    ? catalog.data.accountBankSlugs.flatMap(slug => BANKS.find(bank => bank.slug === slug) ?? [])
    : BANKS;
  const [chosenBank, setBankSlug] = useState(record?.bankSlug ?? "");
  const bankSlug = record?.bankSlug ?? (bankChoices.some(bank => bank.slug === chosenBank) ? chosenBank : bankChoices[0]?.slug ?? "");
  const [name, setName] = useState(record?.name ?? "");
  const [balance, setBalance] = useState(record ? formatBankBalance(record.balance, locale) : "");
  const [lastFour, setLastFour] = useState(record?.lastFourDigits ?? "");
  const [isDefault, setIsDefault] = useState(record?.isDefault ?? false);
  const [invalid, setInvalid] = useState(false);
  const digits = toLatinDigits(balance).replace(/[^\d]/g, "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const lastFourDigits = parseLastFourDigits(lastFour);
    const nextBalance = parseBalanceDigits(balance);
    if (!bankSlug || !name.trim() || nextBalance == null || lastFourDigits === undefined) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    onSubmit({
      bankSlug,
      name: name.trim(),
      balance: nextBalance,
      lastFourDigits,
      isDefault,
    });
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      <fieldset disabled={pending} className="space-y-4">
        {record ? null : (
          <div>
            <p className="mb-2 text-sm muted">{dict.pickBankAccount}</p>
            <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto">
              {bankChoices.map((bank) => (
                <button
                  type="button"
                  key={bank.slug}
                  aria-pressed={bankSlug === bank.slug}
                  onClick={() => setBankSlug(bank.slug)}
                  className={`flex items-center gap-2 rounded-xl border px-2 py-2 text-start text-xs font-semibold ${
                    bankSlug === bank.slug ? "accent-btn border-transparent" : "border-line bg-bg"
                  }`}
                >
                  <BankLogo slug={bank.slug} size={28} />
                  <span className="min-w-0 truncate">{locale === "fa" ? bank.fa : bank.en}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <Field label={dict.bankAccountName} value={name} onChange={setName} placeholder={dict.bankAccountNameHint} />
        <div>
          <Field
            label={dict.initialBalance}
            value={balance}
            inputMode="numeric"
            onChange={(value) => setBalance(formatBankBalanceInput(value, locale))}
          />
          {digits ? <p className="muted mt-2 text-xs leading-5">{tomanAmountHint(digits, locale)}</p> : null}
        </div>
        <Field
          label={`${dict.lastFourDigits} (${dict.lastFourDigitsHint})`}
          value={lastFour}
          inputMode="numeric"
          maxLength={4}
          onChange={(value) => setLastFour(toLatinDigits(value).replace(/[^\d]/g, "").slice(0, 4))}
        />
        {record ? (
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(event) => setIsDefault(event.target.checked)}
            />
            {dict.defaultAccount}
          </label>
        ) : null}
        {invalid || error ? <p className="text-sm text-danger">{error || dict.error}</p> : null}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="rounded-2xl border border-line py-3 text-sm font-semibold" onClick={onClose}>
            {dict.cancel}
          </button>
          <button type="submit" className="accent-btn rounded-2xl py-3 text-sm font-semibold">
            {submitLabel}
          </button>
        </div>
      </fieldset>
    </form>
  );
}

export function BankBalanceForm({
  balance,
  pending,
  error,
  onSubmit,
  onClose,
}: {
  balance: string;
  pending: boolean;
  error: string | null;
  onSubmit: (balance: string) => void;
  onClose: () => void;
}) {
  const { dict, locale } = useApp();
  const [value, setValue] = useState(formatBankBalance(balance, locale));
  const digits = toLatinDigits(value).replace(/[^\d]/g, "");
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const next = parseBalanceDigits(value);
        if (next == null || pending) return;
        onSubmit(next);
      }}
    >
      <Field
        label={dict.adjustBalance}
        value={value}
        inputMode="numeric"
        onChange={(next) => setValue(formatBankBalanceInput(next, locale))}
      />
      {digits ? <p className="muted text-xs leading-5">{tomanAmountHint(digits, locale)}</p> : null}
      {error ? <p className="text-sm text-danger">{dict.error}</p> : null}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="rounded-2xl border border-line py-3 text-sm font-semibold" onClick={onClose}>
          {dict.cancel}
        </button>
        <button type="submit" className="accent-btn rounded-2xl py-3 text-sm font-semibold" disabled={pending}>
          {dict.save}
        </button>
      </div>
    </form>
  );
}
