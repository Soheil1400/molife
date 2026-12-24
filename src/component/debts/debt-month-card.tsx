"use client";

import { Check, Pencil, RotateCcw, Trash2 } from "lucide-react";
import type { DebtRecord } from "@/model/debt";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { JalaliDate } from "@/model/installment";
import { isPastDue } from "@/utils/due-date";
import { formatPlainNumber, formatToman } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";

export type DebtMonthGroup = {
  key: number;
  year: number;
  month: number;
  records: DebtRecord[];
};

export function DebtMonthCard({
  group,
  locale,
  dict,
  today,
  pending,
  compact = false,
  onSettle,
  onEdit,
  onDelete,
}: {
  group: DebtMonthGroup;
  locale: Locale;
  dict: Dictionary;
  today: JalaliDate;
  pending: boolean;
  compact?: boolean;
  onSettle: (record: DebtRecord) => void;
  onEdit: (record: DebtRecord) => void;
  onDelete: (record: DebtRecord) => void;
}) {
  const total = group.records.reduce((sum, record) => sum + record.amount, 0);

  return (
    <section className={`card p-5 ${compact ? "text-sm" : ""}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold">
          {monthLabel(group.month, locale)} {formatPlainNumber(group.year, locale)}
        </h2>
        <p className={`${compact ? "text-xs" : "text-sm"} font-semibold text-ink`}>{formatToman(total, locale)}</p>
      </div>
      <div className="space-y-2">
        {group.records.map((record) => {
          const active = !record.settledAt;
          const status = active ? (isPastDue(record, today) ? dict.debtOverdue : dict.debtOpen) : dict.debtSettled;
          const statusDate = record.settledAt
            ? new Date(record.settledAt).toLocaleDateString(locale === "fa" ? "fa-IR" : "en-US")
            : null;
          return (
            <article key={record.id} className="space-y-2 rounded-2xl bg-bg px-3 py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="wrap-break-word text-sm font-semibold">{record.name}</h3>
                  <p className="muted mt-1 text-xs">
                    {formatPlainNumber(record.jalaliDay, locale)} {monthLabel(record.jalaliMonth, locale)} · {status}
                  </p>
                </div>
                <div className="shrink-0 text-end">
                  <p className={`${compact ? "text-xs" : "text-sm"} font-bold tabular-nums`}>{formatToman(record.amount, locale)}</p>
                  <p className={`mt-1 text-xs ${record.kind === "payable" ? "text-danger" : "text-income"}`}>
                    {record.kind === "payable" ? dict.debtPayable : dict.debtReceivable}
                  </p>
                </div>
              </div>
              {statusDate ? <p className="muted text-xs">{dict.debtSettledOn} · {statusDate}</p> : null}
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" disabled={pending}
                  onClick={() => onSettle(record)}
                  className="card flex min-h-9 items-center gap-1 px-2.5 text-xs font-semibold disabled:opacity-50">
                  {active ? <Check aria-hidden="true" size={15} /> : <RotateCcw aria-hidden="true" size={14} />}
                  {active ? dict.debtSettle : dict.debtReopen}
                </button>
                <button type="button" aria-label={dict.editDebt} disabled={pending}
                  onClick={() => onEdit(record)} className="card ms-auto grid size-9 place-items-center disabled:opacity-50">
                  <Pencil aria-hidden="true" size={15} />
                </button>
                <button type="button" aria-label={dict.delete} disabled={pending}
                  onClick={() => onDelete(record)} className="card grid size-9 place-items-center text-danger disabled:opacity-50">
                  <Trash2 aria-hidden="true" size={15} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
