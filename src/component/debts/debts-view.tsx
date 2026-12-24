"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, History, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { DebtDialog, DebtDialogActions, DebtForm } from "@/component/debts/debt-dialog";
import { PageHeader } from "@/component/page-header";
import { PlusIcon } from "@/component/plus-icon";
import { useApp } from "@/component/providers";
import { CardSkeleton } from "@/component/skeleton";
import type { DebtDetails, DebtRecord } from "@/model/debt";
import { api } from "@/utils/client";
import { groupDebts, summarizeDebts } from "@/utils/debts";
import { isPastDue } from "@/utils/due-date";
import { formatPlainNumber, formatToman } from "@/utils/format";
import { formatJalaliMonthYear } from "@/utils/jalali";
import { useJalaliToday } from "@/utils/use-jalali-today";

type Dialog = { mode: "add" } | { mode: "edit" | "delete"; record: DebtRecord };
type Change =
  | { action: "save"; details: DebtDetails; id?: string }
  | { action: "delete"; id: string }
  | { action: "settle"; id: string; settled: boolean };

const debtsKey = ["debts"] as const;

export function DebtsView() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const client = useQueryClient();
  const query = useQuery({
    queryKey: debtsKey,
    queryFn: ({ signal }) => api<{ debts: DebtRecord[] }>("/api/debts", { signal }),
  });
  const [history, setHistory] = useState(false);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const records = query.data?.debts ?? [];
  const summary = summarizeDebts(records);
  const groups = groupDebts(records, history);

  const update = useMutation({
    mutationFn: (change: Change) => {
      const url = change.id ? `/api/debts/${encodeURIComponent(change.id)}` : "/api/debts";
      if (change.action === "delete") return api(url, { method: "DELETE" });
      if (change.action === "settle") return api(url, { method: "PATCH", body: JSON.stringify({ settled: change.settled }) });
      return api(url, { method: change.id ? "PATCH" : "POST", body: JSON.stringify(change.details) });
    },
    onSuccess: async (_data, change) => {
      await client.invalidateQueries({ queryKey: debtsKey });
      if (change.action !== "settle") setDialog(null);
      if (change.action === "save" && !change.id) setHistory(false);
    },
  });

  function openDialog(next: Dialog) {
    update.reset();
    setDialog(next);
  }

  const total = summary.payable.total + summary.receivable.total;
  const dialogTitle = dialog?.mode === "add" ? dict.addDebt : dialog?.mode === "edit" ? dict.editDebt : dict.deleteDebt;

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BackButton />
          <h1 className="text-xl font-bold">{dict.debts}</h1>
        </div>
        <button type="button" aria-label={dict.addDebt} disabled={!today || update.isPending}
          onClick={() => openDialog({ mode: "add" })} className="card grid size-11 shrink-0 place-items-center disabled:opacity-50">
          <PlusIcon size={18} />
        </button>
      </PageHeader>

      {query.isError ? <p role="alert" className="mb-4 text-sm text-danger">{dict.error}</p> : null}
      {query.isPending || !today ? <CardSkeleton rows={3} /> : null}
      {query.data && today ? (
        <>
          <section aria-label={dict.debtStatus} className="card mb-4 p-4">
            <h2 className="text-sm font-bold">{dict.debtTotal}</h2>
            <p className="mt-1 text-xl font-bold tabular-nums">{formatToman(total, locale)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(["payable", "receivable"] as const).map((kind) => (
                <div key={kind} className="rounded-xl bg-bg p-2.5">
                  <h3 className={`text-xs font-bold ${kind === "payable" ? "text-danger" : "text-income"}`}>
                    {kind === "payable" ? dict.debtPayable : dict.debtReceivable}
                  </h3>
                  <dl className="mt-2 space-y-1 text-xs">
                    <div className="flex flex-wrap justify-between gap-x-1">
                      <dt className="muted">{dict.debtAll}</dt><dd className="font-semibold">{formatToman(summary[kind].total, locale)}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-x-1">
                      <dt className="muted">{dict.debtBalance}</dt><dd className="font-semibold">{formatToman(summary[kind].outstanding, locale)}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </section>

          <div className="mb-4 grid grid-cols-2 gap-2">
            {([false, true] as const).map((option) => (
              <button key={String(option)} type="button" aria-pressed={history === option} onClick={() => setHistory(option)}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold ${history === option ? "accent-btn" : "card"}`}>
                {option ? <History aria-hidden="true" size={15} /> : null}
                {option ? dict.history : dict.debtOpen}
              </button>
            ))}
          </div>
          {update.isError && !dialog ? <p role="alert" className="mb-4 text-sm text-danger">{dict.error}</p> : null}
          {groups.length === 0 ? <p className="card muted p-4 text-sm">{history ? dict.emptyHistory : dict.debtEmpty}</p> : null}
          <div className="space-y-4">
            {groups.map((group) => (
              <section key={group.key} className="card space-y-3 p-4">
                <h2 className="font-bold">{formatJalaliMonthYear(group.year, group.month, locale)}</h2>
                {group.records.map((record) => {
                  const active = !record.settledAt;
                  const status = active ? (isPastDue(record, today) ? dict.debtOverdue : dict.debtOpen) : dict.debtSettled;
                  const statusDate = record.settledAt ? new Date(record.settledAt).toLocaleDateString(locale === "fa" ? "fa-IR" : "en-US") : null;
                  return (
                    <article key={record.id} className="space-y-2 rounded-xl bg-bg p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="wrap-break-word text-sm font-semibold">{record.name}</h3>
                          <p className="muted mt-1 text-xs">
                            {formatPlainNumber(record.jalaliDay, locale)} {formatJalaliMonthYear(record.jalaliYear, record.jalaliMonth, locale)} · {status}
                          </p>
                        </div>
                        <div className="shrink-0 text-end">
                          <p className="text-sm font-bold tabular-nums">{formatToman(record.amount, locale)}</p>
                          <p className={`mt-1 text-xs ${record.kind === "payable" ? "text-danger" : "text-income"}`}>
                            {record.kind === "payable" ? dict.debtPayable : dict.debtReceivable}
                          </p>
                        </div>
                      </div>
                      {statusDate ? <p className="muted text-xs">{dict.debtSettledOn} · {statusDate}</p> : null}
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" disabled={update.isPending}
                          onClick={() => update.mutate({ action: "settle", id: record.id, settled: active })}
                          className="card flex min-h-9 items-center gap-1 px-2.5 text-xs font-semibold disabled:opacity-50">
                          {active ? <Check aria-hidden="true" size={15} /> : <RotateCcw aria-hidden="true" size={14} />}
                          {active ? dict.debtSettle : dict.debtReopen}
                        </button>
                        <button type="button" aria-label={dict.editDebt} disabled={update.isPending}
                          onClick={() => openDialog({ mode: "edit", record })} className="card ms-auto grid size-9 place-items-center disabled:opacity-50">
                          <Pencil aria-hidden="true" size={15} />
                        </button>
                        <button type="button" aria-label={dict.delete} disabled={update.isPending}
                          onClick={() => openDialog({ mode: "delete", record })} className="card grid size-9 place-items-center text-danger disabled:opacity-50">
                          <Trash2 aria-hidden="true" size={15} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>
            ))}
          </div>
        </>
      ) : null}
      {dialog && today ? (
        <DebtDialog title={dialogTitle} pending={update.isPending} onClose={() => setDialog(null)}>
          {dialog.mode === "delete" ? (
            <div className="space-y-4">
              <p className="text-sm">{dialog.record.name}</p>
              {update.isError ? <p role="alert" className="text-sm text-danger">{dict.error}</p> : null}
              <DebtDialogActions pending={update.isPending} onClose={() => setDialog(null)}
                onDelete={() => update.mutate({ action: "delete", id: dialog.record.id })} />
            </div>
          ) : (
            <DebtForm record={dialog.mode === "edit" ? dialog.record : undefined} today={today}
              pending={update.isPending} error={update.isError ? dict.error : null} onClose={() => setDialog(null)}
              onSubmit={(details) => update.mutate({ action: "save", details, id: dialog.mode === "edit" ? dialog.record.id : undefined })} />
          )}
        </DebtDialog>
      ) : null}
    </main>
  );
}
