"use client";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/component/providers";
import { getOfflineStatus, prepareOfflineSession, setConnection } from "@/utils/offline/session";
import { getQueue, refreshQueue, syncOfflineTransactions } from "@/utils/offline/queue";
import { warmOfflinePages } from "@/utils/offline/warm";
import { invalidateTransactionQueries } from "@/utils/queries";
import { useOfflineStatus } from "@/component/offline-status";

function OfflineRouteWarmer({ allowed, enabled, online }: { allowed: boolean; enabled: boolean; online: boolean }) {
  const pathname = usePathname();
  const warmedPaths = useRef(new Set<string>());
  useEffect(() => {
    if (!allowed || !enabled || !online || !pathname) return;
    if (warmedPaths.current.has(pathname)) return;
    warmedPaths.current.add(pathname);
    void warmOfflinePages([pathname]).catch(() => { warmedPaths.current.delete(pathname); });
  }, [allowed, enabled, online, pathname]);
  return null;
}

export function OfflineGate({ children }: { children: ReactNode }) {
  const { locale } = useApp();
  const client = useQueryClient();
  const status = useOfflineStatus();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const fa = locale === "fa";
  useEffect(() => {
    let alive = true;
    async function sync() {
      if (!alive || !navigator.onLine || !getOfflineStatus().enabled) return;
      const current = getQueue();
      if (!current.length || current[0].status === "rejected") return;
      if (await syncOfflineTransactions()) await invalidateTransactionQueries(client);
    }
    async function start() {
      const previousOwner = getOfflineStatus().owner;
      const valid = await prepareOfflineSession();
      if (!alive) return;
      if (previousOwner && previousOwner !== getOfflineStatus().owner) { client.clear(); window.location.reload(); return; }
      setAllowed(valid);
      await refreshQueue();
      if (valid) await sync();
      else if (getOfflineStatus().online) window.location.replace("/login");
    }
    void start();
    function online() {
      setConnection(true);
      void start().then(() => client.invalidateQueries());
    }
    function offline() { setConnection(false); }
    function storage(event: StorageEvent) {
      if (event.key === "molife-auth-change" || event.key === "molife-offline-setting") { client.clear(); window.location.reload(); }
      if (event.key === "molife-outbox-change") void refreshQueue();
    }
    function click(event: MouseEvent) {
      if (getOfflineStatus().online && navigator.onLine) return;
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute("download")) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
      if (url.pathname === location.pathname && url.hash) return;
      // Use cached HTML routes, not Next RSC prefetches with router-specific keys.
      event.preventDefault();
      location.assign(url.href);
    }
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void sync(); }, 30_000);
    window.addEventListener("online", online); window.addEventListener("offline", offline);
    window.addEventListener("storage", storage); document.addEventListener("click", click, true);
    return () => {
      alive = false; clearInterval(timer);
      window.removeEventListener("online", online); window.removeEventListener("offline", offline);
      window.removeEventListener("storage", storage); document.removeEventListener("click", click, true);
    };
  }, [client]);
  if (allowed === false) return <div className="phone-shell items-center justify-center gap-3 p-6 text-center">
    <p className="font-bold">{fa ? "دسترسی آفلاین فعال نیست" : "Offline access is unavailable"}</p>
    <p className="muted text-sm">{fa ? "برای ورود یا فعال‌سازی مجدد به اینترنت وصل شو." : "Connect to the internet to sign in or enable offline access."}</p>
    <button className="accent-btn rounded-lg px-4 py-2 text-sm" onClick={() => location.reload()}>{fa ? "تلاش مجدد" : "Try again"}</button>
  </div>;
  return <>
    {allowed === null ? <div className="phone-shell items-center justify-center"><p className="muted text-sm">{fa ? "در حال آماده‌سازی…" : "Preparing…"}</p></div> : null}
    {allowed ? (
      <Suspense fallback={null}>
        <OfflineRouteWarmer allowed={allowed} enabled={status.enabled} online={status.online} />
      </Suspense>
    ) : null}
    <div className={allowed ? "contents" : "hidden"} aria-hidden={allowed ? undefined : true} inert={allowed ? undefined : true}>
      {children}
    </div>
  </>;
}
