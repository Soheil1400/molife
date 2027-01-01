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
import type { MarketCatalogResponse, MarketQuote, MarketReturns } from "@/model/market";
import { MARKET_RANKING_BATCH_SIZE, type MarketRankingRow } from "@/utils/market-ranking";
import type { UserProfile } from "@/utils/profile";
import { reportDateText, type ReportRange } from "@/utils/report-range";
import type { ReportResponse } from "@/model/report";
import type { BankAccountRecord } from "@/model/bank-account";

export type {
  AssetRecord,
  HomeTx,
  InstallmentTx,
  LoanTx,
  MarketsResponse,
  StatsResponse,
};

export const queryKeys = {
  transactions: (year: number, month: number, accountId = "") => ["transactions", year, month, accountId] as const,
  assets: ["assets"] as const,
  stats: (year: number, month: number, accountId = "") => ["stats", year, month, accountId] as const,
  accountTransactions: (accountId: string, range = "all", from = "", to = "") =>
    ["account-transactions", accountId, range, from, to] as const,
  installments: ["installments"] as const,
  loans: ["loans"] as const,
  loanCatalog: ["loan-catalog"] as const,
  markets: (ids: string[]) => ["markets", ids.join(",")] as const,
  marketReturns: (id: string) => ["market-returns", id] as const,
  marketCatalog: ["market-catalog"] as const,
  profile: ["profile"] as const,
  bankAccounts: ["bank-accounts"] as const,
};

export function transactionsQuery(year: number, month: number, accountId = "") {
  const account = accountId ? `&accountId=${encodeURIComponent(accountId)}` : "";
  return queryOptions({
    queryKey: queryKeys.transactions(year, month, accountId),
    queryFn: () =>
      api<{ transactions: HomeTx[] }>(`/api/transactions?year=${year}&month=${month}${account}`),
  });
}

export function assetsQuery() {
  return queryOptions({
    queryKey: queryKeys.assets,
    queryFn: () => api<{ assets: AssetRecord[] }>(`/api/assets?t=${Date.now()}`),
    refetchInterval: () => (typeof document !== "undefined" && document.visibilityState === "hidden" ? false : 45_000),
    refetchIntervalInBackground: false,
    staleTime: 15_000,
  });
}

export function statsQuery(year: number, month: number, accountId = "") {
  const query =
    month > 0 ? `year=${year}&month=${month}` : `year=${year}`;
  const account = accountId ? `&accountId=${encodeURIComponent(accountId)}` : "";
  return queryOptions({
    queryKey: queryKeys.stats(year, month, accountId),
    queryFn: () => api<StatsResponse>(`/api/stats?${query}${account}`),
  });
}

export function reportQuery(range: ReportRange | null) {
  const params = range ? new URLSearchParams({ period: range.period, from: reportDateText(range.start), to: reportDateText(range.end) }).toString() : "";
  return queryOptions({
    queryKey: ["stats", "report", params] as const,
    enabled: Boolean(range),
    queryFn: ({ signal }) => api<ReportResponse>(`/api/reports?${params}`, { signal }),
  });
}

export type AccountTxPage = { transactions: HomeTx[]; hasMore: boolean; years?: number[] };

export function accountTransactionsPath(
  accountId: string,
  skip: number,
  range: string,
  from?: { year: number; month: number; day: number } | null,
  to?: { year: number; month: number; day: number } | null,
) {
  const params = new URLSearchParams({ skip: String(skip), range });
  if (range !== "all" && from && to) {
    params.set("from", reportDateText(from));
    params.set("to", reportDateText(to));
  }
  // Also keep the legacy custom fields for older server deployments.
  if (range === "custom" && from && to) {
    params.set("fromYear", String(from.year));
    params.set("fromMonth", String(from.month));
    params.set("fromDay", String(from.day));
    params.set("toYear", String(to.year));
    params.set("toMonth", String(to.month));
    params.set("toDay", String(to.day));
  }
  return `/api/bank-accounts/${encodeURIComponent(accountId)}/transactions?${params}`;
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
    staleTime: 60_000,
  });
}

export function profileQuery() {
  return queryOptions({
    queryKey: queryKeys.profile,
    queryFn: () => api<{ profile: UserProfile; isAdmin?: boolean }>("/api/profile"),
  });
}

export function bankAccountsQuery() {
  return queryOptions({
    queryKey: queryKeys.bankAccounts,
    queryFn: () => api<{ accounts: BankAccountRecord[] }>("/api/bank-accounts"),
  });
}

export function marketsQuery(ids: string[]) {
  return queryOptions({
    queryKey: queryKeys.markets(ids),
    queryFn: () => fetchMarkets(ids),
    enabled: ids.length > 0,
    refetchInterval: () => (typeof document !== "undefined" && document.visibilityState === "hidden" ? false : 30_000),
    refetchIntervalInBackground: false,
    staleTime: 15_000,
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
    staleTime: 60_000,
  });
}

const clientQuoteCache = new Map<string, MarketQuote>();

export function cachedClientQuotes(ids: string[]) {
  return ids.map((id) => clientQuoteCache.get(id)).filter((quote): quote is MarketQuote => Boolean(quote));
}

export async function fetchMarkets(ids: string[], fresh = false) {
  if (ids.length === 0) {
    return { quotes: [], updatedAt: new Date().toISOString() } satisfies MarketsResponse;
  }
  const data = await api<MarketsResponse>("/api/market/quotes", {
    method: "POST",
    body: JSON.stringify({ ids, fresh }),
  });
  for (const quote of data.quotes) clientQuoteCache.set(quote.id, quote);
  return data;
}

export async function invalidateTransactionQueries(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["transactions"] }),
    queryClient.invalidateQueries({ queryKey: ["stats"] }),
    queryClient.invalidateQueries({ queryKey: ["installments"] }),
    queryClient.invalidateQueries({ queryKey: ["loans"] }),
    queryClient.invalidateQueries({ queryKey: ["bank-accounts"] }),
    queryClient.invalidateQueries({ queryKey: ["account-transactions"] }),
  ]);
}

export function marketRankingQuery(ids: string[]) {
  return queryOptions({
    queryKey: ["market-ranking", ids.join(",")] as const,
    enabled: ids.length > 0,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async ({ signal }) => {
      const batches: string[][] = [];
      for (let i = 0; i < ids.length; i += MARKET_RANKING_BATCH_SIZE) {
        batches.push(ids.slice(i, i + MARKET_RANKING_BATCH_SIZE));
      }
      const rows: MarketRankingRow[] = [];
      let failedBatches = 0;
      let next = 0;
      async function loadBatches() {
        while (next < batches.length) {
          signal.throwIfAborted();
          const batch = batches[next++];
          try {
            const result = await api<{ rows: MarketRankingRow[] }>(
              `/api/markets/ranking?ids=${encodeURIComponent(batch.join(","))}`,
              { signal },
            );
            rows.push(...result.rows);
          } catch {
            signal.throwIfAborted();
            failedBatches++;
          }
        }
      }
      await Promise.all([loadBatches(), loadBatches()]);
      if (failedBatches && failedBatches === batches.length) throw new Error("Market ranking unavailable");
      return { rows, failedBatches };
    },
  });
}
