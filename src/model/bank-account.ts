export type BankAccountRecord = {
  id: string;
  bankSlug: string;
  name: string;
  balance: string;
  lastFourDigits: string | null;
  isDefault: boolean;
  sortOrder: number;
  transactionCount?: number;
};

export type BankAccountInput = {
  bankSlug: string;
  name: string;
  balance: string;
  lastFourDigits: string | null;
  isDefault?: boolean;
};
