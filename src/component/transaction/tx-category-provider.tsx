"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import type { CustomTransactionCategory } from "@/model/transaction-category";
import { api } from "@/utils/client";

export const transactionCategoriesKey = ["transaction-categories"] as const;

const TxCategoryContext = createContext<ReadonlyMap<string, CustomTransactionCategory>>(new Map());

export function TxCategoryProvider({ children }: { children: ReactNode }) {
  const { data } = useQuery({
    queryKey: transactionCategoriesKey,
    queryFn: ({ signal }) => api<{ categories: CustomTransactionCategory[] }>("/api/transaction-categories", { signal }),
    staleTime: 60_000,
  });
  const categories = useMemo(() => new Map(data?.categories.map((category) => [category.id, category])), [data]);
  return <TxCategoryContext.Provider value={categories}>{children}</TxCategoryContext.Provider>;
}

export function useTxCategories() {
  return useContext(TxCategoryContext);
}
