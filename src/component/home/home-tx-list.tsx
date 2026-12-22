import Link from "next/link";
import { ProviderIcon } from "@/component/provider-icon";
import { TxIcon } from "@/component/tx-icon";
import { formatPlainNumber, formatToman } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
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
          <div key={tx.id} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {tx.provider ? (
                <ProviderIcon provider={tx.provider} size={44} />
              ) : (
                <TxIcon category={tx.category} colored />
              )}
              <div>
                <p className="font-medium">{tx.name}</p>
                <p className="muted text-xs">
                  {tx.provider
                    ? `${dict[tx.provider as keyof typeof dict] ?? tx.provider} · ${dict.installmentOf} ${formatPlainNumber(tx.installmentIndex ?? 1, locale)}/${formatPlainNumber(tx.installmentCount ?? 1, locale)}`
                    : (dict[tx.category as keyof typeof dict] ?? tx.category)}{" "}
                  · {formatPlainNumber(tx.jalaliDay, locale)}{" "}
                  {monthLabel(tx.jalaliMonth, locale)}
                </p>
              </div>
            </div>
            <p
              className={`font-semibold ${
                tx.type === "income" ? "text-income" : "text-danger"
              }`}
            >
              {tx.type === "income" ? "+" : "-"}
              {formatToman(tx.amount, locale)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
