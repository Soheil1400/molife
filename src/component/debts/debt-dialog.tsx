"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { Field } from "@/component/field";
import { JalaliDateField } from "@/component/jalali-date-field";
import { useApp } from "@/component/providers";
import type { DebtDetails, DebtKind, DebtRecord } from "@/model/debt";
import type { JalaliDate } from "@/model/installment";
import { parseDebtDetails } from "@/utils/debts";
import { formatInputAmount, parseAmount } from "@/utils/format";

export function DebtDialog({
  title, pending, onClose, children,
}: { title: string; pending: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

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
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      {children}
    </dialog>
  );
}

export function DebtForm({
  record, today, pending, error, onSubmit, onClose,
}: {
  record?: DebtRecord;
  today: JalaliDate;
  pending: boolean;
  error: string | null;
  onSubmit: (details: DebtDetails) => void;
  onClose: () => void;
}) {
  const { dict, locale } = useApp();
  const [kind, setKind] = useState<DebtKind>(record?.kind ?? "payable");
  const [name, setName] = useState(record?.name ?? "");
  const [amount, setAmount] = useState(record ? formatInputAmount(String(record.amount), locale) : "");
  const [date, setDate] = useState(record
    ? { year: record.jalaliYear, month: record.jalaliMonth, day: record.jalaliDay }
    : today);
  const [invalid, setInvalid] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const details = parseDebtDetails({
      name, kind, amount: parseAmount(amount),
      jalaliYear: date.year, jalaliMonth: date.month, jalaliDay: date.day,
    });
    setInvalid(!details);
    if (details) onSubmit(details);
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      <fieldset disabled={pending} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {(["payable", "receivable"] as const).map((option) => (
            <button type="button" key={option} aria-pressed={kind === option} onClick={() => setKind(option)}
              className={`rounded-xl border py-3 text-sm font-semibold ${kind === option ? "accent-btn border-transparent" : "border-line bg-bg"}`}>
              {option === "payable" ? dict.debtPayable : dict.debtReceivable}
            </button>
          ))}
        </div>
        <label className="block">
          <span className="muted mb-2 block text-sm">{dict.name}</span>
          <input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)}
            className="w-full rounded-2xl border border-line bg-bg px-4 py-3 outline-none" />
        </label>
        <Field label={dict.amount} value={amount} inputMode="numeric"
          onChange={(value) => setAmount(formatInputAmount(value, locale))} />
        <JalaliDateField {...date} today={today} allowFuture onChange={setDate} label={dict.debtDueDate} />
      </fieldset>
      {invalid || error ? <p role="alert" className="text-sm text-danger">{invalid ? dict.required : error}</p> : null}
      <DebtDialogActions pending={pending} onClose={onClose} />
    </form>
  );
}

export function DebtDialogActions({
  pending, onClose, onDelete,
}: { pending: boolean; onClose: () => void; onDelete?: () => void }) {
  const { dict } = useApp();
  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" disabled={pending} onClick={onClose} className="rounded-xl bg-bg py-3 font-semibold">{dict.cancel}</button>
      <button type={onDelete ? "button" : "submit"} onClick={onDelete} disabled={pending} aria-busy={pending}
        className={`flex items-center justify-center gap-2 rounded-xl py-3 font-semibold disabled:opacity-70 ${onDelete ? "bg-danger text-white" : "accent-btn"}`}>
        {pending ? <LoaderCircle aria-hidden="true" size={16} className="motion-safe:animate-spin" /> : null}
        {onDelete ? dict.delete : dict.save}
      </button>
    </div>
  );
}
