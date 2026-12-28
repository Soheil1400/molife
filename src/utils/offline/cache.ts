import type { MarketQuote } from "@/model/market";
import type { MarketsResponse } from "@/model/query";
import { listLocal, readLocal, writeLocal } from "./store";

const GET_PATHS = new Set([
  "/api/assets", "/api/transactions", "/api/stats", "/api/reports", "/api/profile",
  "/api/bank-accounts", "/api/loans", "/api/loans/catalog", "/api/installments", "/api/debts",
  "/api/transaction-categories", "/api/markets/catalog", "/api/markets/returns",
  "/api/markets/calendar", "/api/markets/sentiment", "/api/markets/iran", "/api/markets/ranking", "/api/markets/gold-fund", "/api/markets/premarket",
]);

export function snapshotKey(url: string, method: string) {
  if (method !== "GET" || !url.startsWith("/api/")) return null;
  const parsed = new URL(url, "https://molife.invalid");
  if (!GET_PATHS.has(parsed.pathname) && !/^\/api\/bank-accounts\/[^/]+\/transactions$/.test(parsed.pathname)) return null;
  if (parsed.pathname === "/api/assets") parsed.searchParams.delete("t");
  parsed.searchParams.sort();
  return parsed.pathname + parsed.search;
}
export function quoteIds(url: string, method: string, body: BodyInit | null | undefined): string[] | null {
  if (url !== "/api/market/quotes" || method !== "POST" || typeof body !== "string") return null;
  try {
    const { ids } = JSON.parse(body);
    return Array.isArray(ids) ? [...new Set<string>(ids.filter((id: unknown) => typeof id === "string"))].slice(0, 80) : null;
  } catch { return null; }
}
type Snapshot = { savedAt: number; data: unknown };
export async function saveSnapshot(owner: string, key: string, data: unknown) {
  await writeLocal(`read:${owner}:${key}`, { savedAt: Date.now(), data } satisfies Snapshot);
  // Limit historical query entries; do not prune pending financial changes.
  const entries = await listLocal<Snapshot>(`read:${owner}:`);
  if (entries.length > 200) {
    const { deleteLocal } = await import("./store");
    await Promise.all(entries.sort((a,b) => a.value.savedAt-b.value.savedAt).slice(0, entries.length-200).map(entry => deleteLocal(entry.key)));
  }
}
export async function loadSnapshot(owner: string, key: string) {
  const data = (await readLocal<Snapshot>(`read:${owner}:${key}`))?.data;
  if (data && typeof data === "object" && "quotes" in data && Array.isArray(data.quotes)) {
    return { ...data, quotes: data.quotes.map(quote => ({ ...quote, stale: true })) };
  }
  return data;
}
export async function saveQuotes(owner: string, quotes: MarketQuote[]) {
  // Preserve the last successful quote, not the placeholder zero from an outage.
  await Promise.all(quotes.filter(q => !q.stale && Number.isFinite(q.price) && q.price > 0)
    .map(q => writeLocal(`quote:${owner}:${q.id}`, q)));
}
export async function loadQuotes(owner: string, ids: string[]): Promise<MarketsResponse> {
  const quotes = (await Promise.all(ids.map(id => readLocal<MarketQuote>(`quote:${owner}:${id}`))))
    .filter((q): q is MarketQuote => q !== undefined).map(q => ({ ...q, stale: true }));
  return { quotes, updatedAt: quotes.map(q => q.updatedAt).sort().at(-1) ?? "" };
}
