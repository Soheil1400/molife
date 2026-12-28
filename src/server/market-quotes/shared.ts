export function finiteOrNull(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) && number !== 0 ? number : null;
}

function withCacheBust(url: string) {
  const parsed = new URL(url);
  parsed.searchParams.set("_", `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  return parsed.toString();
}

export async function fetchJson(
  url: string,
  bustQuery = true,
  extraHeaders?: Record<string, string>,
  timeoutMs = 8000,
) {
  const response = await fetch(bustQuery ? withCacheBust(url) : url, {
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      Accept: "application/json",
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
      "User-Agent": "Mozilla/5.0 MoneyManager/1.0",
      "X-Request-Time": `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      ...extraHeaders,
    },
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

export const QUOTE_TTL_MS = 45_000;

export async function mapPool<T, R>(items: T[], limit: number, worker: (item: T) => Promise<R>) {
  const results: R[] = new Array(items.length);
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await worker(items[current]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()));
  return results;
}
