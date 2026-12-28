import { CURRENCIES, currencyQuoteDivisor } from "@/utils/currencies";
import { fetchJson, QUOTE_TTL_MS } from "./shared";
import type { QuoteInput } from "./types";

export const TGJU_KEYS: Record<string, string> = {
  ...Object.fromEntries(CURRENCIES.map(([code, key]) => [`fx_${code}`, key])),
  quarter: "rob",
  half: "nim",
  emami: "sekee",
  bahar: "sekeb",
  mesghal: "mesghal",
  gold18: "geram18",
  gold24: "geram24",
  silver999: "silver_999",
};

function parseLooseNumber(value: unknown) {
  const number = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(number) ? number : null;
}

let tgjuCache: { at: number; data: Record<string, QuoteInput> } | null = null;

export async function loadTgjuQuotes() {
  if (tgjuCache && Date.now() - tgjuCache.at < QUOTE_TTL_MS) return tgjuCache.data;
  const payload = await fetchJson("https://call.tgju.org/ajax.json", false);
  const current = payload?.current ?? {};
  const mapped: Record<string, QuoteInput> = {};
  for (const [id, key] of Object.entries(TGJU_KEYS)) {
    const row = current[key];
    const rial = parseLooseNumber(row?.p);
    if (rial == null || rial <= 0) continue;
    const changeAbs = Number(row?.dp);
    const change =
      Number.isFinite(changeAbs) && changeAbs !== 0
        ? row?.dt === "low"
          ? -Math.abs(changeAbs)
          : Math.abs(changeAbs)
        : Number.isFinite(changeAbs)
          ? changeAbs
          : null;
    const high = parseLooseNumber(row?.h);
    const low = parseLooseNumber(row?.l);
    mapped[id] = {
      price: rial / currencyQuoteDivisor(id),
      changePercent: change,
      high: high != null && high > 0 ? high / currencyQuoteDivisor(id) : null,
      low: low != null && low > 0 ? low / currencyQuoteDivisor(id) : null,
    };
  }
  tgjuCache = { at: Date.now(), data: mapped };
  return mapped;
}
