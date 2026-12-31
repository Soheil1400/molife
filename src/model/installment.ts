import type { InstallmentTx } from "@/model/query";

export type JalaliDate = {
  year: number;
  month: number;
  day: number;
};

export type InstallmentDue = JalaliDate & {
  amount: number;
  index: number;
};

export type InstallmentProviderGroup = {
  provider: string;
  items: InstallmentTx[];
  total: number;
};

export type InstallmentMonthGroup = {
  key: string;
  year: number;
  month: number;
  providers: InstallmentProviderGroup[];
  total: number;
};

export type InstallmentPlanRecord = {
  id: string;
  provider: string;
  planType: string;
  name: string;
  totalAmount: number;
  purchaseYear?: number;
  purchaseMonth?: number;
  purchaseDay?: number;
};

export type InstallmentStatusItem = {
  provider: string;
  count: number;
  paid: number;
  remaining: number;
  total: number;
  progress: number;
};

export type InstallmentStatusSummary = {
  total: number;
  paid: number;
  remaining: number;
  items: InstallmentStatusItem[];
};
