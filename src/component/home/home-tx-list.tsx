"use client";

import Link from "next/link";
import { TxRow } from "@/component/transaction/tx-row";
import { useTxManage } from "@/component/transaction/use-tx-manage";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { HomeTx } from "@/model/query";

export function HomeTxList({
  transactions,
  locale,
  dict,
}: {
  transactions: HomeTx[];
  locale: Locale;
  dict: Dictionary;
}) {
  const manage = useTxManage(locale, dict);
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">{dict.recent}</h2>
        <Link href="/stats" className="text-sm muted">
          {dict.seeAll}
        </Link>
      </div>
      {transactions.length === 0 ? (
        <p className="muted text-sm">{dict.emptyTx}</p>
      ) : null}
      <div className="space-y-3">
        {transactions.slice(0, 8).map((tx) => (
          <TxRow
            key={tx.id}
            tx={tx}
            locale={locale}
            dict={dict}
            iconSize={44}
            amountClassName="text-sm font-semibold"
            editOpen={manage.editingId === tx.id}
            onEdit={manage.startEdit}
            onDelete={manage.startDelete}
          />
        ))}
      </div>
      {manage.drawers}
    </section>
  );
}
