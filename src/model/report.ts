import type { HomeTx } from "@/model/query";
export type ReportAmount = { type: "income" | "expense"; category: string; accountId: string | null; amount: number };
export type ReportResponse = { transactions: HomeTx[]; previous: ReportAmount[]; years: number[] };
