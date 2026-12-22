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
