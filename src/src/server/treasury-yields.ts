const SERIES: Record<string, string> = {
  bond2: "DGS2",
  bond10: "DGS10",
  bond30: "DGS30",
};

type YieldPoint = { t: number; p: number };
type YieldHistory = Record<string, YieldPoint[]>;

const CACHE_MS = 60 * 60 * 1000;
let cache: { expiresAt: number; data: YieldHistory } | undefined;
let pending: Promise<YieldHistory> | undefined;

export function isTreasuryYield(id: string) {
  return Object.hasOwn(SERIES, id);
}

async function fetchTreasuryHistory(): Promise<YieldHistory> {
  const start = new Date(Date.now() - 400 * 86400_000).toISOString().slice(0, 10);
  const url = new URL("https://fred.stlouisfed.org/graph/fredgraph.csv");
  url.searchParams.set("id", Object.values(SERIES).join(","));
  url.searchParams.set("cosd", start);

  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`FRED request failed: ${response.status}`);

  const [header, ...rows] = (await response.text()).trim().split(/\r?\n/);
  const columns = header.replace(/^\uFEFF/, "").split(",");
  const history: YieldHistory = {};

  for (const [id, series] of Object.entries(SERIES)) {
    const index = columns.indexOf(series);
    if (index < 1) throw new Error(`Missing FRED series ${series}`);
    const points: YieldPoint[] = [];

    for (const row of rows) {
      const fields = row.split(",");
      const rawYield = fields[index]?.trim();
      const p = Number(rawYield);
      const t = Date.parse(`${fields[0]}T00:00:00Z`) / 1000;
      if (rawYield && Number.isFinite(p) && Number.isFinite(t)) points.push({ p, t });
    }

    if (points.length === 0) throw new Error(`No FRED observations for ${series}`);
    history[id] = points.sort((left, right) => left.t - right.t);
  }

  return history;
}

export async function getTreasuryHistory(id: string): Promise<YieldPoint[]> {
  if (!isTreasuryYield(id)) return [];
  if (cache && Date.now() < cache.expiresAt) return cache.data[id];

  pending ??= fetchTreasuryHistory()
    .then((data) => {
      cache = { data, expiresAt: Date.now() + CACHE_MS };
      return data;
    })
    .finally(() => {
      pending = undefined;
    });
  const history = await pending;
  return history[id];
}
