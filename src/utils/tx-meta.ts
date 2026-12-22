import { formatPlainNumber } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { HomeTx } from "@/model/query";

export function isLoanTx(tx: Pick<HomeTx, "loanPlanId" | "category" | "provider">) {
  return Boolean(tx.loanPlanId) || tx.category === "loan";
}

export function isLockedTx(
  tx: Pick<HomeTx, "loanPlanId" | "installmentPlanId" | "provider">,
) {
  return Boolean(tx.loanPlanId || tx.installmentPlanId || tx.provider);
}

export function transactionSubtitle(
  tx: HomeTx,
  dict: Dictionary,
  locale: Locale,
  resolveBankLabel?: (id: string, locale: Locale) => string,
) {
  const date = `${formatPlainNumber(tx.jalaliDay, locale)} ${monthLabel(tx.jalaliMonth, locale)}`;
  if (isLoanTx(tx) && tx.provider) {
    const name = resolveBankLabel?.(tx.provider, locale) ?? tx.provider;
    return `${name} · ${dict.installmentOf} ${formatPlainNumber(tx.installmentIndex ?? 1, locale)}/${formatPlainNumber(tx.installmentCount ?? 1, locale)} · ${date}`;
  }
  if (tx.provider) {
    return `${dict[tx.provider as keyof typeof dict] ?? tx.provider} · ${dict.installmentOf} ${formatPlainNumber(tx.installmentIndex ?? 1, locale)}/${formatPlainNumber(tx.installmentCount ?? 1, locale)} · ${date}`;
  }
  return `${dict[tx.category as keyof typeof dict] ?? tx.category} · ${date}`;
}
