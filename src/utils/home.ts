import type { HomeTx } from "@/model/query";

export function sumByType(transactions: HomeTx[], type: HomeTx["type"]) {
  return transactions
    .filter((tx) => tx.type === type)
    .reduce((sum, tx) => sum + tx.amount, 0);
}
