import type { MarketCatalogResponse, MarketQuote } from "@/model/market";

export type HomeTx = {
  id: string;
  type: "income" | "expense" | "transfer";
  name: string;
  amount: number;
  category: string;
  jalaliYear: number;
  jalaliMonth: number;
  jalaliDay: number;
  provider: string | null;
  installmentIndex: number | null;
  installmentCount: number | null;
  installmentPlanId?: string | null;
  loanPlanId: string | null;
  quantity?: number;
  accountId?: string | null;
  toAccountId?: string | null;
};

export type AssetRecord = {
  id: string;
  name: string;
  type: string;
  quantity: number;
  buyPrice: number | null;
  manualValue: number | null;
  liveValue: number;
  priceUnavailable?: boolean;
  costValue: number | null;
  pnl: number | null;
  buyCurrency: "toman" | "usd" | null;
};

export type StatsResponse = {
  year: number;
  month: number;
  income: number;
  expense: number;
  monthly: { month: number; income: number; expense: number }[];
  categories: Record<string, number>;
  incomeCategories: Record<string, number>;
  years: number[];
  currentYear: number;
};

export type InstallmentTx = {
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
  installmentPlanId?: string | null;
  installmentPaidAt?: string | null;
};

export type LoanTx = {
  id: string;
  name: string;
  amount: number;
  jalaliYear: number;
  jalaliMonth: number;
  jalaliDay: number;
  provider: string | null;
  installmentIndex: number | null;
  installmentCount: number | null;
  loanPlanId: string | null;
  loanPaidAt: string | null;
};

export type MarketsResponse = {
  quotes: MarketQuote[];
  updatedAt: string;
};

export type { MarketCatalogResponse };
