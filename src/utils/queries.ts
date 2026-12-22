import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { api } from "@/utils/client";
import type {
  AssetRecord,
  HomeTx,
  InstallmentTx,
  LoanTx,
  MarketsResponse,
  StatsResponse,
} from "@/model/query";
import type { InstallmentPlanRecord } from "@/model/installment";
import type { LoanCatalogResponse, LoanPlanRecord } from "@/model/loan";
import type { MarketCatalogResponse, MarketReturns } from "@/model/market";
import type { UserProfile } from "@/utils/profile";

export type {
  AssetRecord,
  HomeTx,
  InstallmentTx,
  LoanTx,
  MarketsResponse,
  StatsResponse,
};

export const queryKeys = {
  transactions: (year: number, month: number) => ["transactions", year, month] as const,
  assets: ["assets"] as const,
  stats: (year: number, month: number) => ["stats", year, month] as const,
  installments: ["installments"] as const,
  loans: ["loans"] as const,
  loanCatalog: ["loan-catalog"] as const,
  markets: (ids: string[]) => ["markets", ids.join(",")] as const,
  marketReturns: (id: string) => ["market-returns", id] as const,
  marketCatalog: ["market-catalog"] as const,
  profile: ["profile"] as const,
};

export function transactionsQuery(year: number, month: number) {
  return queryOptions({
    queryKey: queryKeys.transactions(year, month),
    queryFn: () =>
      api<{ transactions: HomeTx[] }>(`/api/transactions?year=${year}&month=${month}`),
  });
}

export function assetsQuery() {
  return queryOptions({
    queryKey: queryKeys.assets,
    queryFn: () => api<{ assets: AssetRecord[] }>(`/api/assets?t=${Date.now()}`),
    refetchInterval: 5000,
    staleTime: 0,
  });
}

export function statsQuery(year: number, month: number) {
  const query =
    month > 0 ? `year=${year}&month=${month}` : `year=${year}`;
  return queryOptions({
    queryKey: queryKeys.stats(year, month),
    queryFn: () => api<StatsResponse>(`/api/stats?${query}`),
  });
}

export function installmentsQuery() {
  return queryOptions({
    queryKey: queryKeys.installments,
    queryFn: () =>
      api<{ transactions: InstallmentTx[]; plans: InstallmentPlanRecord[] }>("/api/installments"),
  });
}

export function loansQuery() {
  return queryOptions({
    queryKey: queryKeys.loans,
    queryFn: () => api<{ transactions: LoanTx[]; plans: LoanPlanRecord[] }>("/api/loans"),
  });
}

export function loanCatalogQuery() {
  return queryOptions({
    queryKey: queryKeys.loanCatalog,
    queryFn: () => api<LoanCatalogResponse>("/api/loans/catalog"),
    staleTime: 5 * 60_000,
  });
}

export function profileQuery() {
  return queryOptions({
    queryKey: queryKeys.profile,
    queryFn: () => api<{ profile: UserProfile }>("/api/profile"),
  });
}

export function marketsQuery(ids: string[]) {
  return queryOptions({
    queryKey: queryKeys.markets(ids),
    queryFn: () => fetchMarkets(ids),
    enabled: ids.length > 0,
    refetchInterval: 5000,
    staleTime: 0,
    placeholderData: (previous) => previous,
  });
}

export function marketReturnsQuery(id: string) {
  return queryOptions({
    queryKey: queryKeys.marketReturns(id),
    queryFn: () => api<MarketReturns>(`/api/markets/returns?id=${encodeURIComponent(id)}`),
    staleTime: 60_000,
  });
}

export function marketCatalogQuery() {
  return queryOptions({
    queryKey: queryKeys.marketCatalog,
    queryFn: () => api<MarketCatalogResponse>("/api/markets/catalog"),
    staleTime: 5 * 60_000,
  });
}

export async function fetchMarkets(ids: string[], fresh = false) {
  if (ids.length === 0) {
    return { quotes: [], updatedAt: new Date().toISOString() } satisfies MarketsResponse;
  }
  return api<MarketsResponse>(
    `/api/markets?ids=${encodeURIComponent(ids.join(","))}&t=${Date.now()}${fresh ? "&fresh=1" : ""}`,
  );
}

export async function invalidateTransactionQueries(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["transactions"] }),
    queryClient.invalidateQueries({ queryKey: ["stats"] }),
    queryClient.invalidateQueries({ queryKey: ["installments"] }),
    queryClient.invalidateQueries({ queryKey: ["loans"] }),
  ]);
}
