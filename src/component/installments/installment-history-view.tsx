"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BackButton } from "@/component/back-button";
import { InstallmentPurchaseDrawer } from "@/component/installments/installment-purchase-drawer";
import { PageHeader } from "@/component/page-header";
import { ProviderIcon } from "@/component/provider-icon";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton } from "@/component/skeleton";
import { Snackbar } from "@/component/snackbar";
import { api } from "@/utils/client";
import { formatPlainNumber, formatToman } from "@/utils/format";
import { monthStamp } from "@/utils/installment-groups";
import { monthLabel } from "@/utils/jalali";
import { installmentsQuery, invalidateTransactionQueries } from "@/utils/queries";
import { useJalaliToday } from "@/utils/use-jalali-today";
import type { Snack } from "@/model/ui";

export function InstallmentHistoryView() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const queryClient = useQueryClient();
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const snackTimer = useRef<number | null>(null);

  const installmentsQueryResult = useQuery(installmentsQuery());
  const transactions = installmentsQueryResult.data?.transactions;
  const plans = installmentsQueryResult.data?.plans ?? [];
  const loading = !today || installmentsQueryResult.isPending;

  const historyMonths = useMemo(() => {
    const byMonth = new Map<
      string,
      {
        key: string;
        year: number;
        month: number;
        items: Array<{
          plan: (typeof plans)[number];
          total: number;
          settled: boolean;
        }>;
      }
    >();
    const allRows = transactions ?? [];
    for (const plan of plans) {
      const planRows = allRows.filter((tx) => tx.installmentPlanId === plan.id);
      const firstRow = planRows[0];
      const year = plan.purchaseYear ?? firstRow?.jalaliYear ?? today?.year ?? 0;
      const month = plan.purchaseMonth ?? firstRow?.jalaliMonth ?? today?.month ?? 0;
      const key = `${year}-${month}`;
      const total = planRows.reduce((sum, tx) => sum + tx.amount, 0) || plan.totalAmount;
      const settled = planRows.length > 0 && planRows.every((tx) => Boolean(tx.installmentPaidAt));
      const bucket = byMonth.get(key);
      if (bucket) {
        bucket.items.push({ plan, total, settled });
      } else {
        byMonth.set(key, { key, year, month, items: [{ plan, total, settled }] });
      }
    }
    return Array.from(byMonth.values()).sort(
      (a, b) => monthStamp(b.year, b.month) - monthStamp(a.year, a.month),
    );
  }, [plans, transactions, today]);

  const selectedPlan = useMemo(
    () => (selectedPlanId ? plans.find((plan) => plan.id === selectedPlanId) ?? null : null),
    [plans, selectedPlanId],
  );
  const selectedPlanTransactions = useMemo(
    () =>
      selectedPlanId
        ? (transactions ?? []).filter((tx) => tx.installmentPlanId === selectedPlanId)
        : [],
    [transactions, selectedPlanId],
  );

  useEffect(() => {
    return () => {
      if (snackTimer.current) window.clearTimeout(snackTimer.current);
    };
  }, []);

  function showSnack(text: string, tone: Snack["tone"] = "ok") {
    if (snackTimer.current) window.clearTimeout(snackTimer.current);
    setSnack({ text, tone });
    snackTimer.current = window.setTimeout(() => {
      setSnack(null);
      snackTimer.current = null;
    }, 3200);
  }

  const editPlan = useMutation({
    mutationFn: ({ id, name, totalAmount }: { id: string; name: string; totalAmount: number }) =>
      api(`/api/installments/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ name, totalAmount }),
      }),
    onSuccess: async () => {
      await invalidateTransactionQueries(queryClient);
      showSnack(dict.txUpdated);
    },
    onError: () => showSnack(dict.error, "err"),
  });

  const deletePlan = useMutation({
    mutationFn: (id: string) =>
      api(`/api/installments/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
    onSuccess: async () => {
      await invalidateTransactionQueries(queryClient);
      closeDetail();
      showSnack(dict.txDeleted);
    },
    onError: () => showSnack(dict.error, "err"),
  });

  function openDetail(id: string) {
    setSelectedPlanId(id);
    requestAnimationFrame(() => setDetailVisible(true));
  }

  function closeDetail() {
    setDetailVisible(false);
    window.setTimeout(() => setSelectedPlanId(null), 280);
  }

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
      <PageHeader className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{dict.history}</h1>
        <BackButton href="/installments" />
      </PageHeader>

      {historyMonths.length === 0 ? (
        <p className="muted text-sm">{dict.emptyHistory}</p>
      ) : (
        <div className="space-y-4">
          {historyMonths.map((group) => (
            <section key={group.key} className="card p-4 space-y-2.5">
              <h2 className="font-semibold text-ink">
                {monthLabel(group.month, locale)} {formatPlainNumber(group.year, locale)}
              </h2>
              <div className="space-y-2">
                {group.items.map(({ plan, total, settled }) => {
                  const providerName = dict[plan.provider as keyof typeof dict] ?? plan.provider;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => openDetail(plan.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl bg-bg px-3 py-3 text-start transition-opacity active:opacity-80"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <ProviderIcon provider={plan.provider} size={36} />
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-ink">{plan.name}</span>
                            {settled ? (
                              <span className="shrink-0 rounded-full bg-income/15 px-2 py-0.5 text-[10px] font-semibold text-income">
                                {locale === "fa" ? "تسویه شد" : "Settled"}
                              </span>
                            ) : null}
                          </span>
                          <span className="muted block text-[11px] leading-4">{providerName}</span>
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-ink">
                        {formatToman(total, locale)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {selectedPlan ? (
        <InstallmentPurchaseDrawer
          visible={detailVisible}
          plan={selectedPlan}
          transactions={selectedPlanTransactions}
          today={today}
          locale={locale}
          dict={dict}
          saving={editPlan.isPending}
          deleting={deletePlan.isPending}
          onClose={closeDetail}
          onEdit={(payload) => editPlan.mutate({ id: selectedPlan.id, ...payload })}
          onDelete={() => deletePlan.mutate(selectedPlan.id)}
        />
      ) : null}

      {snack ? <Snackbar snack={snack} /> : null}
    </main>
  );
}
