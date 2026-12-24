export type GoldFundMetrics = {
  premium: { percent: number; date: string; jalaliDate: string | null; source: "fundbase" | "shakhesban" } | null;
  impliedDollar: { toman: number; scope: "fund" | "group" } | null;
};
