"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, Plus, WalletCards } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { BankAccountDialog, BankAccountForm } from "@/component/bank-accounts/bank-account-dialog";
import { BankCard } from "@/component/bank-accounts/bank-card";
import { PageHeader } from "@/component/page-header";
import { PrivacyToggle } from "@/component/privacy-toggle";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton, Skeleton } from "@/component/skeleton";
import { Snackbar } from "@/component/snackbar";
import type { BankAccountInput, BankAccountRecord } from "@/model/bank-account";
import type { Snack } from "@/model/ui";
import { api } from "@/utils/client";
import { BANK_BALANCE_MASK, formatBankBalance, sumBankBalances } from "@/utils/bank-accounts";
import { formatPlainNumber } from "@/utils/format";
import { bankAccountsQuery, queryKeys } from "@/utils/queries";

type Dialog =
  | { mode: "add" }
  | { mode: "edit"; record: BankAccountRecord };

export function BankAccountsView() {
  const { dict, locale, hideBalances } = useApp();
  const client = useQueryClient();
  const query = useQuery(bankAccountsQuery());
  const accounts = useMemo(() => {
    const rows = [...(query.data?.accounts ?? [])];
    rows.sort((first, second) => Number(second.isDefault) - Number(first.isDefault) || first.sortOrder - second.sortOrder);
    return rows;
  }, [query.data?.accounts]);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [snack, setSnack] = useState<Snack | null>(null);
  const total = useMemo(() => sumBankBalances(accounts), [accounts]);

  const mutation = useMutation({
    mutationFn: async (change:
      | { action: "save"; input: BankAccountInput; id?: string }
      | { action: "delete"; id: string }) => {
      if (change.action === "delete") {
        return api(`/api/bank-accounts/${encodeURIComponent(change.id)}`, { method: "DELETE" });
      }
      const url = change.id ? `/api/bank-accounts/${encodeURIComponent(change.id)}` : "/api/bank-accounts";
      return api(url, { method: change.id ? "PATCH" : "POST", body: JSON.stringify(change.input) });
    },
    onSuccess: async (_data, change) => {
      await client.invalidateQueries({ queryKey: queryKeys.bankAccounts });
      setDialog(null);
      setSnack({
        text: change.action === "delete" ? dict.bankAccountDeleted : dict.bankAccountSaved,
        tone: "ok",
      });
      window.setTimeout(() => setSnack(null), 2200);
    },
  });

  if (query.isPending) {
    return (
      <main className="px-4 pb-8">
        <PageHeaderSkeleton />
        <Skeleton className="mb-4 h-16" />
        <CardSkeleton rows={2} />
      </main>
    );
  }

  return (
    <main className="px-4 pb-8">
      {snack ? <Snackbar snack={snack} /> : null}
      <PageHeader className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <BackButton />
          <h1 className="truncate text-xl font-bold">{dict.bankAccounts}</h1>
        </div>
        <div className="flex items-center gap-2">
          <PrivacyToggle />
          <button
            type="button"
            className="card flex h-11 w-11 items-center justify-center"
            aria-label={dict.addBankAccount}
            onClick={() => setDialog({ mode: "add" })}
          >
            <Plus size={18} />
          </button>
        </div>
      </PageHeader>

      {query.isError ? <p className="mb-4 text-sm text-danger" role="alert">{dict.error}</p> : null}

      {accounts.length === 0 ? (
        <button
          type="button"
          onClick={() => setDialog({ mode: "add" })}
          className="flex min-h-52 w-full flex-col items-center justify-center gap-3 rounded-[22px] border-2 border-dashed border-line bg-card px-6 py-10 text-center"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-bg">
            <WalletCards size={26} aria-hidden="true" />
          </span>
          <span className="text-base font-bold">{dict.firstBankCard}</span>
          <span className="muted text-sm">{dict.bankAccountsEmptyHint}</span>
        </button>
      ) : (
        <>
          <section className="card mb-4 p-4">
            <p className="muted text-xs">{dict.totalBankBalance}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {hideBalances ? BANK_BALANCE_MASK : formatBankBalance(total, locale)}
              <span className="ms-1 text-xs font-medium opacity-80">{dict.tomanUnit}</span>
            </p>
          </section>

          <div className="space-y-4 pt-2">
            {accounts.map((account) => (
              <div key={account.id}>
                <div className="relative z-10">
                  <BankCard
                    account={account}
                    locale={locale}
                    dict={dict}
                    hidden={hideBalances}
                    onOpen={() => setDialog({ mode: "edit", record: account })}
                  />
                </div>
                <Link
                  href={`/bank-accounts/${account.id}/transactions`}
                  className="card relative z-0 -mt-11 flex h-[5.5rem] items-end justify-between px-3 pb-2.5 pt-11"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="text-sm font-semibold">{dict.accountTxDetails}</span>
                    <span className="rounded-full bg-bg px-2 py-0.5 text-[10px] font-semibold tabular-nums">
                      {formatPlainNumber(account.transactionCount ?? 0, locale)} {dict.transactionCount}
                    </span>
                  </span>
                  <ChevronLeft size={18} aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </>
      )}

      {dialog?.mode === "add" || dialog?.mode === "edit" ? (
        <BankAccountDialog
          title={dialog.mode === "add" ? dict.addBankAccount : dict.editBankAccount}
          pending={mutation.isPending}
          onClose={() => setDialog(null)}
          onDelete={dialog.mode === "edit" ? () => mutation.mutate({ action: "delete", id: dialog.record.id }) : undefined}
          error={mutation.isError ? dict.error : null}
        >
          <BankAccountForm
            record={dialog.mode === "edit" ? dialog.record : undefined}
            pending={mutation.isPending}
            error={mutation.isError ? dict.error : null}
            submitLabel={dict.save}
            onSubmit={(input) => mutation.mutate({ action: "save", input, id: dialog.mode === "edit" ? dialog.record.id : undefined })}
            onClose={() => setDialog(null)}
          />
        </BankAccountDialog>
      ) : null}
    </main>
  );
}
