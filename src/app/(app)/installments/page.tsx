"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { BackButton } from "@/components/back-button";
import { ProviderIcon } from "@/components/provider-icon";
import { useApp } from "@/components/providers";
import { CardSkeleton, PageHeaderSkeleton } from "@/components/skeleton";
import { TX_SAVED_EVENT } from "@/components/add-transaction-drawer";
import { api } from "@/lib/client";
import { INSTALLMENT_PROVIDERS } from "@/lib/constants";
import { formatPlainNumber, formatToman } from "@/lib/format";
import { monthLabel } from "@/lib/jalali";
import { useJalaliToday } from "@/lib/use-jalali-today";

type InstallmentTx = {
  id: string;
  name: string;
  amount: number;
  jalaliYear: number;
  jalaliMonth: number;
  jalaliDay: number;
  provider: string | null;
  planType: string | null;
  installmentIndex: number | null;
  installmentCount: number | null;
};

type ProviderGroup = {
  provider: string;
  items: InstallmentTx[];
  total: number;
};

type MonthGroup = {
  key: string;
  year: number;
  month: number;
  providers: ProviderGroup[];
  total: number;
};

function monthStamp(year: number, month: number) {
  return year * 12 + month;
}

function providerOrder(provider: string) {
  const index = INSTALLMENT_PROVIDERS.indexOf(
    provider as (typeof INSTALLMENT_PROVIDERS)[number],
  );
  return index === -1 ? INSTALLMENT_PROVIDERS.length : index;
}

export default function InstallmentsPage() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const [transactions, setTransactions] = useState<InstallmentTx[]>([]);
  const [loading, setLoading] = useState(true);
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    function load(showLoading = true) {
      if (showLoading) setLoading(true);
      api<{ transactions: InstallmentTx[] }>("/api/installments")
        .then((data) => {
          if (!cancelled) setTransactions(data.transactions);
        })
        .catch(() => {
          if (!cancelled) setTransactions([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }
    load();
    const onSaved = () => load(false);
    window.addEventListener(TX_SAVED_EVENT, onSaved);
    return () => {
      cancelled = true;
      window.removeEventListener(TX_SAVED_EVENT, onSaved);
    };
  }, []);

  const groups = useMemo(() => {
    if (!today) return [];
    const map = new Map<string, MonthGroup>();
    for (const tx of transactions) {
      const key = `${tx.jalaliYear}-${tx.jalaliMonth}`;
      const current = map.get(key) ?? {
        key,
        year: tx.jalaliYear,
        month: tx.jalaliMonth,
        providers: [],
        total: 0,
      };
      const provider = tx.provider ?? "other";
      let providerGroup = current.providers.find((item) => item.provider === provider);
      if (!providerGroup) {
        providerGroup = { provider, items: [], total: 0 };
        current.providers.push(providerGroup);
      }
      providerGroup.items.push(tx);
      providerGroup.total += tx.amount;
      current.total += tx.amount;
      map.set(key, current);
    }
    const all = Array.from(map.values())
      .map((group) => ({
        ...group,
        providers: group.providers.sort(
          (a, b) => providerOrder(a.provider) - providerOrder(b.provider),
        ),
      }))
      .sort((a, b) => monthStamp(a.year, a.month) - monthStamp(b.year, b.month));
    const todayStamp = monthStamp(today.year, today.month);
    const overdue = all.filter((group) => monthStamp(group.year, group.month) < todayStamp);
    const upcoming = all.filter((group) => monthStamp(group.year, group.month) >= todayStamp);
    return [...overdue, ...upcoming];
  }, [transactions, today]);

  function toggle(key: string) {
    setOpenKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  }

  if (!today || loading) {
    return (
      <main className="px-4 pt-6">
        <PageHeaderSkeleton />
        <CardSkeleton rows={4} />
      </main>
    );
  }

  return (
    <main className="px-4 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{dict.installments}</h1>
        <BackButton href="/home" />
      </div>

      {groups.length === 0 ? (
        <p className="muted text-sm">{dict.emptyInstallments}</p>
      ) : null}

      <div className="space-y-4">
        {groups.map((group) => (
          <section key={group.key} className="card p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-semibold">
                {monthLabel(group.month, locale)} {formatPlainNumber(group.year, locale)}
              </h2>
              <p className="text-sm font-semibold text-ink">{formatToman(group.total, locale)}</p>
            </div>
            <div className="space-y-2">
              {group.providers.map((providerGroup) => {
                const openKey = `${group.key}-${providerGroup.provider}`;
                const open = openKeys.includes(openKey);
                return (
                  <div key={openKey} className="rounded-2xl bg-bg">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between gap-3 px-3 py-3 text-start"
                      onClick={() => toggle(openKey)}
                      aria-expanded={open}
                    >
                      <span className="flex items-center gap-3">
                        <ProviderIcon provider={providerGroup.provider} size={40} />
                        <span className="font-semibold">
                          {dict[providerGroup.provider as keyof typeof dict] ??
                            providerGroup.provider}
                        </span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-ink">
                          {formatToman(providerGroup.total, locale)}
                        </span>
                        <ChevronDown
                          size={18}
                          className={`muted transition-transform ${open ? "rotate-180" : ""}`}
                        />
                      </span>
                    </button>
                    {open ? (
                      <div className="space-y-3 border-t border-line px-3 py-3">
                        {providerGroup.items.map((tx) => (
                          <div key={tx.id} className="flex items-center justify-between gap-3">
                            <div>
                              <p className="font-medium">{tx.name}</p>
                              <p className="muted text-xs">
                                {formatPlainNumber(tx.jalaliDay, locale)}{" "}
                                {monthLabel(tx.jalaliMonth, locale)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-card px-2 py-1 text-xs font-semibold">
                                {dict.installmentOf}{" "}
                                {formatPlainNumber(tx.installmentIndex ?? 1, locale)}
                              </span>
                              <p className="text-sm font-semibold text-ink">
                                {formatToman(tx.amount, locale)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
