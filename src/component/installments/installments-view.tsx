"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BackButton } from "@/component/back-button";
import { InstallmentMonthCard } from "@/component/installments/installment-month-card";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton } from "@/component/skeleton";
import { groupInstallments } from "@/utils/installment-groups";
import { installmentsQuery } from "@/utils/queries";
import { useJalaliToday } from "@/utils/use-jalali-today";

export function InstallmentsView() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const installmentsQueryResult = useQuery(installmentsQuery());
  const transactions = installmentsQueryResult.data?.transactions;
  const loading = !today || installmentsQueryResult.isPending;

  const groups = useMemo(() => {
    if (!today) return [];
    return groupInstallments(transactions ?? [], today);
  }, [transactions, today]);

  function toggle(key: string) {
    setOpenKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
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
        <h1 className="text-2xl font-bold">{dict.installments}</h1>
        <BackButton href="/home" />
      </PageHeader>

      {groups.length === 0 ? (
        <p className="muted text-sm">{dict.emptyInstallments}</p>
      ) : null}

      <div className="space-y-4">
        {groups.map((group) => (
          <InstallmentMonthCard
            key={group.key}
            group={group}
            locale={locale}
            dict={dict}
            openKeys={openKeys}
            onToggle={toggle}
          />
        ))}
      </div>
    </main>
  );
}
