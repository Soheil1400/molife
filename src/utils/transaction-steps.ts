import type { InstallmentPlanType, InstallmentProvider } from "@/model/constants";
import type { PayMethod, TxStepKey } from "@/model/ui";

export const PLAN_LABEL: Record<
  InstallmentPlanType,
  "planSingle" | "planTwo" | "planThree" | "planFour" | "planFourStore" | "planFourOnline"
> = {
  single: "planSingle",
  two: "planTwo",
  three: "planThree",
  four: "planFour",
  four_store: "planFourStore",
  four_online: "planFourOnline",
};

export function transactionSteps(
  type: "expense" | "income" | "transfer" | null,
  payMethod: PayMethod | null,
  provider: InstallmentProvider | null,
): TxStepKey[] {
  if (type === "income") return ["type", "details", "category"];
  if (type === "transfer") return ["type", "details"];
  if (type === "expense" && payMethod === "cash") {
    return ["type", "payMethod", "details", "category"];
  }
  if (type === "expense" && payMethod === "installment") {
    if (provider === "torob") {
      return ["type", "payMethod", "provider", "details", "category"];
    }
    return ["type", "payMethod", "provider", "plan", "details", "category"];
  }
  if (type === "expense") return ["type", "payMethod"];
  return ["type"];
}
