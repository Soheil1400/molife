import type { InstallmentDue, JalaliDate } from "@/model/installment";
import type { LoanTx } from "@/model/query";

export type LoanDue = InstallmentDue;

export type LoanBankGroup = {
  bank: string;
  items: LoanTx[];
  total: number;
};

export type LoanMonthGroup = {
  key: string;
  year: number;
  month: number;
  banks: LoanBankGroup[];
  total: number;
};

export type BankRecord = {
  id: string;
  fa: string;
  en: string;
  logo: string;
};

export type LoanOfferKind = "qard" | "murabaha" | "choice";

export type LoanOfferRecord = {
  id: string;
  bank: string;
  titleFa: string;
  titleEn: string;
  kind: LoanOfferKind;
  rate: number;
  noteFa: string;
  noteEn: string;
};

export type LoanCatalogResponse = {
  banks: BankRecord[];
  offers: LoanOfferRecord[];
};

export type { JalaliDate };
