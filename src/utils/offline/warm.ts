import { api } from "@/utils/client";
import { getJalaliParts } from "@/utils/jalali";
import { reportDateText, reportRange } from "@/utils/report-range";

export async function warmOfflinePages(paths?: string[]) {
  if (!("serviceWorker" in navigator)) throw new Error("offline_worker_unavailable");
  const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  const ready = registration.active ? registration : await navigator.serviceWorker.ready;
  const candidate = ready.installing ?? ready.waiting ?? ready.active;
  if (!candidate) throw new Error("offline_worker_unavailable");
  const worker: ServiceWorker = candidate;
  if (worker.state !== "activated") await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => finish(new Error("offline_worker_timeout")), 15_000);
    const finish = (error?: Error) => {
      clearTimeout(timeout); worker.removeEventListener("statechange", check);
      if (error) reject(error); else resolve();
    };
    function check() {
      if (worker.state === "activated") finish();
      else if (worker.state === "redundant") finish(new Error("offline_worker_unavailable"));
      else if (worker.state === "installed") worker.postMessage({ type: "SKIP_WAITING" });
    }
    worker.addEventListener("statechange", check); check();
  });
  return new Promise<{ cached: number; total: number }>((resolve, reject) => {
    const channel = new MessageChannel();
    const timeout = setTimeout(() => { channel.port1.close(); reject(new Error("offline_warm_timeout")); }, 90_000);
    channel.port1.onmessage = event => {
      clearTimeout(timeout); channel.port1.close();
      resolve({ cached: Number(event.data.cached ?? 0), total: Number(event.data.total ?? 0) });
    };
    worker.postMessage({ type: "WARM_OFFLINE_PAGES", paths }, [channel.port2]);
  });
}

/** Cache the ordinary current-period data through the same authenticated API client. */
export async function warmOfflineData() {
  const today = getJalaliParts();
  const report = (period: "day" | "week" | "month" | "year") => {
    const range = reportRange(period, today);
    return "/api/reports?" + new URLSearchParams({ period, from: reportDateText(range.start), to: reportDateText(range.end) });
  };
  const urls = [
    "/api/assets", "/api/profile", "/api/bank-accounts", "/api/loans", "/api/loans/catalog", "/api/installments",
    "/api/debts", "/api/transaction-categories", "/api/markets/catalog",
    `/api/transactions?year=${today.year}&month=${today.month}`,
    report("month"), report("year"), report("week"), report("day"),
  ];
  let failures = 0;
  // Constrain background requests to avoid spamming market providers.
  for (let i = 0; i < urls.length; i += 3) {
    const results = await Promise.allSettled(urls.slice(i,i+3).map(url => api(url, { signal: AbortSignal.timeout(15000) })));
    failures += results.filter(result => result.status === "rejected").length;
  }
  return failures;
}
