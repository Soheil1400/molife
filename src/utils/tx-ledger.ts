export type LedgerTx = {
  type: string;
  amount: number;
  accountId?: string | null;
  toAccountId?: string | null;
  loanPlanId?: string | null;
  loanPaidAt?: Date | string | null;
  installmentPlanId?: string | null;
  installmentPaidAt?: Date | string | null;
};

export type BalanceDelta = {
  accountId: string;
  delta: bigint;
};

export function isTransferType(type: string) {
  return type === "transfer";
}

export function shouldAffectBalance(tx: LedgerTx) {
  if (tx.loanPlanId && !tx.loanPaidAt) return false;
  if (tx.installmentPlanId && !tx.installmentPaidAt) return false;
  return tx.type === "income" || tx.type === "expense" || tx.type === "transfer";
}

export function balanceDeltas(tx: LedgerTx): BalanceDelta[] {
  if (!shouldAffectBalance(tx)) return [];
  const amount = BigInt(Math.round(tx.amount));
  if (amount <= BigInt(0)) return [];
  if (tx.type === "income" && tx.accountId) return [{ accountId: tx.accountId, delta: amount }];
  if (tx.type === "expense" && tx.accountId) return [{ accountId: tx.accountId, delta: -amount }];
  if (tx.type === "transfer") {
    const rows: BalanceDelta[] = [];
    if (tx.accountId) rows.push({ accountId: tx.accountId, delta: -amount });
    if (tx.toAccountId) rows.push({ accountId: tx.toAccountId, delta: amount });
    return rows;
  }
  return [];
}

export function previewBalanceAfter(balance: string, type: string, amount: number, role: "source" | "destination" = "source") {
  const current = BigInt(balance || "0");
  const value = BigInt(Math.max(0, Math.round(amount)));
  if (type === "income" || (type === "transfer" && role === "destination")) return (current + value).toString();
  if (type === "expense" || type === "transfer") return (current - value).toString();
  return current.toString();
}

export function reverseBalanceDeltas(tx: LedgerTx): BalanceDelta[] {
  return balanceDeltas(tx).map((item) => ({ accountId: item.accountId, delta: -item.delta }));
}

export function balanceAfterDeltas(balance: string, accountId: string, deltas: BalanceDelta[]) {
  return deltas.reduce(
    (sum, item) => (item.accountId === accountId ? sum + item.delta : sum),
    BigInt(balance || "0"),
  ).toString();
}

export function restoredAccountBalance(balance: string, accountId: string, original?: LedgerTx | null) {
  if (!original) return balance || "0";
  return balanceAfterDeltas(balance, accountId, reverseBalanceDeltas(original));
}

export function exceedsBalance(balance: string, amount: number) {
  return BigInt(Math.max(0, Math.round(amount))) > BigInt(balance || "0");
}
