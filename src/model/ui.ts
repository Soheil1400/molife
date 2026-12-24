export type SnackTone = "ok" | "err" | "warn";

export type Snack = {
  text: string;
  tone: SnackTone;
};

export type TxStepKey =
  | "type"
  | "payMethod"
  | "provider"
  | "plan"
  | "details"
  | "category"
  | "newCategory";

export type PayMethod = "cash" | "installment";
