import type { CollateralCategory, CollateralOffer } from "@/utils/collateral-loans";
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
  inactiveBanks?: BankRecord[];
  accountBankSlugs?: string[];
  collateralCategoryIds?: string[];
  collateralOfferIds?: string[];
  collateralCategories?: Record<CollateralCategory, { fa: string; en: string }>;
  collateralOffers?: CollateralOffer[];
};

export type LoanPlanRecord = {
  id: string;
  bank: string;
  principal: number;
  annualRate: number;
  months: number;
  monthlyPayment: number;
  startYear: number;
  startMonth: number;
  startDay: number;
};

export type LoanStatusItem = LoanPlanRecord & {
  paid: number;
  remaining: number;
  total: number;
  paidCount: number;
  progress: number;
};

export type LoanStatusSummary = {
  borrowed: number;
  paid: number;
  remaining: number;
  items: LoanStatusItem[];
};

export type { JalaliDate };
