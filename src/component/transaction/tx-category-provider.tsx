"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import type { CustomTransactionCategory } from "@/model/transaction-category";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/utils/constants";
import { useApp } from "@/component/providers";
import { api } from "@/utils/client";

export const transactionCategoriesKey = ["transaction-categories"] as const;

const TxCategoryContext = createContext<ReadonlyMap<string, CustomTransactionCategory>>(new Map());
type BuiltInCategories = { expense: readonly string[]; income: readonly string[] };
const defaults: BuiltInCategories = { expense: EXPENSE_CATEGORIES, income: INCOME_CATEGORIES };
const BuiltInContext = createContext<BuiltInCategories>(defaults);

type GlobalCategory = Omit<CustomTransactionCategory, "name"> & { fa: string; en: string };
export function TxCategoryProvider({ children }: { children: ReactNode }) {
  const { locale } = useApp();
  const { data } = useQuery({
    queryKey: transactionCategoriesKey,
    queryFn: ({ signal }) => api<{ categories: CustomTransactionCategory[]; builtIn?: BuiltInCategories; global?: GlobalCategory[] }>("/api/transaction-categories", { signal }),
    staleTime: 60_000,
  });
  const categories = useMemo(() => new Map([
    ...(data?.categories ?? []),
    ...(data?.global ?? []).map(item => ({ ...item, name: item[locale], isGlobal: true })),
  ].map(category => [category.id, category])), [data, locale]);
  return <TxCategoryContext.Provider value={categories}><BuiltInContext.Provider value={data?.builtIn ?? defaults}>{children}</BuiltInContext.Provider></TxCategoryContext.Provider>;
}

export function useTxCategories() {
  return useContext(TxCategoryContext);
}

export function useBuiltInCategories() {
  return useContext(BuiltInContext);
}
