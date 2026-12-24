"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChartNoAxesColumn, History } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { DebtDialog, DebtDialogActions, DebtForm } from "@/component/debts/debt-dialog";
import { DebtMonthCard } from "@/component/debts/debt-month-card";
import { DebtStatusDrawer } from "@/component/debts/debt-status-drawer";
import { HistoryDrawer } from "@/component/history-drawer";
import { PageHeader } from "@/component/page-header";
import { PlusIcon } from "@/component/plus-icon";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton } from "@/component/skeleton";
import type { DebtDetails, DebtRecord } from "@/model/debt";
import { api } from "@/utils/client";
import { groupDebts, summarizeDebts } from "@/utils/debts";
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
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [statusOpen, setStatusOpen] = useState(false);
  const [statusVisible, setStatusVisible] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const records = query.data?.debts ?? [];
  const summary = useMemo(() => summarizeDebts(records), [records]);
  const groups = useMemo(() => groupDebts(records, false), [records]);
  const historyGroups = useMemo(() => groupDebts(records, true), [records]);
  const loading = !today || query.isPending;
  const hasDebts = records.length > 0;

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
    },
  });

  function openDialog(next: Dialog) {
    update.reset();
    setDialog(next);
  }

  function openStatus() {
    setStatusOpen(true);
    requestAnimationFrame(() => setStatusVisible(true));
  }

  function closeStatus() {
    setStatusVisible(false);
    window.setTimeout(() => setStatusOpen(false), 280);
  }

  function openHistory() {
    setHistoryOpen(true);
    requestAnimationFrame(() => setHistoryVisible(true));
  }

  function closeHistory() {
    setHistoryVisible(false);
    window.setTimeout(() => setHistoryOpen(false), 280);
  }

  const dialogTitle = dialog?.mode === "add" ? dict.addDebt : dialog?.mode === "edit" ? dict.editDebt : dict.deleteDebt;

  if (loading) {
    return (
      <main className="px-4 pb-6">
        <PageHeaderSkeleton />
        <CardSkeleton rows={4} />
      </main>
    );
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{dict.debts}</h1>
        <div className="flex h-11 items-center gap-2" style={{ height: "2.75rem" }}>
          <button
            type="button"
            aria-label={dict.addDebt}
            disabled={update.isPending}
            onClick={() => openDialog({ mode: "add" })}
            className="accent-btn flex h-full items-center justify-center gap-2 rounded-[14px] px-3 text-sm font-semibold disabled:opacity-50"
            style={{ height: "100%", boxSizing: "border-box", paddingBlock: 0, fontSize: "0.875rem", lineHeight: "1.25rem", fontWeight: 600, appearance: "none" }}
          >
            <PlusIcon size={16} />
            {dict.addDebt}
          </button>
          <BackButton href="/home" />
        </div>
      </PageHeader>

      {query.isError ? <p role="alert" className="mb-4 text-sm text-danger">{dict.error}</p> : null}

      {!hasDebts ? <p className="muted text-sm">{dict.debtEmpty}</p> : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="card flex h-12 items-center justify-center gap-1.5 rounded-[14px] px-2 text-[12px] leading-4 font-semibold whitespace-nowrap"
              onClick={openStatus}
            >
              <ChartNoAxesColumn size={16} />
              {dict.debtStatus}
            </button>
            <button
              type="button"
              className="card flex h-12 items-center justify-center gap-1.5 rounded-[14px] px-2 text-[12px] leading-4 font-semibold whitespace-nowrap"
              onClick={openHistory}
            >
              <History size={16} />
              {dict.history}
            </button>
          </div>
          {update.isError && !dialog ? <p role="alert" className="text-sm text-danger">{dict.error}</p> : null}
          {groups.length === 0 ? (
            <p className="muted text-sm">{dict.debtEmpty}</p>
          ) : (
            groups.map((group) => (
              <DebtMonthCard
                key={group.key}
                group={group}
                locale={locale}
                dict={dict}
                today={today}
                pending={update.isPending}
                onSettle={(record) => update.mutate({ action: "settle", id: record.id, settled: !record.settledAt })}
                onEdit={(record) => openDialog({ mode: "edit", record })}
                onDelete={(record) => openDialog({ mode: "delete", record })}
              />
            ))
          )}
        </div>
      )}

      {statusOpen ? (
        <DebtStatusDrawer
          visible={statusVisible}
          locale={locale}
          dict={dict}
          summary={summary}
          onClose={closeStatus}
        />
      ) : null}

      {historyOpen ? (
        <HistoryDrawer
          visible={historyVisible}
          title={dict.history}
          empty={historyGroups.length === 0}
          dict={dict}
          onClose={closeHistory}
        >
          {historyGroups.map((group) => (
            <DebtMonthCard
              key={group.key}
              group={group}
              compact
              locale={locale}
              dict={dict}
              today={today}
              pending={update.isPending}
              onSettle={(record) => update.mutate({ action: "settle", id: record.id, settled: !record.settledAt })}
              onEdit={(record) => openDialog({ mode: "edit", record })}
              onDelete={(record) => openDialog({ mode: "delete", record })}
            />
          ))}
        </HistoryDrawer>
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
