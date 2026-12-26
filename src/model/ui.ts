export type SnackTone = "ok" | "err" | "warn";

export type Snack = {
  text: string;
  tone: SnackTone;
};

export type TxStepKey =
  | "type"
  | "smartPaste"
  | "payMethod"
  | "provider"
  | "plan"
  | "details"
  | "date"
  | "category"
  | "newCategory";

export type PayMethod = "cash" | "installment";
