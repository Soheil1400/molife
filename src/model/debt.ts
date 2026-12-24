export type DebtKind = "payable" | "receivable";

export type DebtDetails = {
  kind: DebtKind;
  name: string;
  amount: number;
  jalaliYear: number;
  jalaliMonth: number;
  jalaliDay: number;
};

export type DebtRecord = DebtDetails & {
  id: string;
  settledAt: string | null;
};
