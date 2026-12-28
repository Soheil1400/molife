"use client";
import { useState } from "react";
import { CloudOff, RefreshCw, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/component/providers";
import { useOfflineQueue, useOfflineStatus } from "@/component/offline-status";
import { formatGrouped } from "@/utils/format";
import { clearSnapshotWarnings, setOfflineEnabled } from "@/utils/offline/session";
import { discardRejected, pendingTransactions, retryRejected, syncOfflineTransactions } from "@/utils/offline/queue";
import { warmOfflineData, warmOfflinePages } from "@/utils/offline/warm";
import { invalidateTransactionQueries } from "@/utils/queries";

function rejectionReason(error: string | undefined, fa: boolean) {
  switch (error) {
    case "account_changed":
      return fa ? "حساب انتخاب‌شده تغییر کرده یا حذف شده است." : "The selected account changed or was deleted.";
    case "operation_conflict":
      return fa ? "تداخل در شناسه تراکنش ثبت‌شده." : "Conflicting operation ID for this transaction.";
    case "invalidOperation":
      return fa ? "درخواست همگام‌سازی نامعتبر است." : "Invalid sync operation request.";
    default:
      return fa ? "اطلاعات تراکنش توسط سرور پذیرفته نشد." : "Transaction data was rejected by the server.";
  }
}

export function OfflineSettings() {
  const { locale } = useApp();
  const fa = locale === "fa";
  const status = useOfflineStatus();
  const queue = useOfflineQueue();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function toggle() {
    setBusy(true); setMessage("");
    try {
      if (status.enabled) {
        if (await pendingTransactions()) throw new Error("pending");
        await setOfflineEnabled(false);
      } else {
        await setOfflineEnabled(true);
        const [pages, errors] = await Promise.all([warmOfflinePages(), warmOfflineData()]);
        setMessage(errors || pages.cached !== pages.total ? (fa ? "بعضی صفحات یا اطلاعات آماده نشد؛ بعداً دوباره تلاش کن." : "Some pages or data could not be cached. Try again later.")
          : (fa ? "صفحات اصلی و اطلاعات فعلی برای استفاده آفلاین آماده‌اند." : "Core pages and current data are ready for offline use."));
      }
    } catch (error) {
      setMessage(error instanceof Error && error.message === "pending"
        ? (fa ? "ابتدا صف تراکنش‌ها را همگام کن." : "Sync the transaction queue first.")
        : (fa ? "آماده‌سازی حالت آفلاین کامل نشد." : "Offline preparation could not finish."));
    } finally { setBusy(false); }
  }
  async function sync() {
    setBusy(true); setMessage("");
    try {
      const sent = await syncOfflineTransactions();
      if (sent) await invalidateTransactionQueries(client);
      if (status.online) {
        const [pages, errors] = await Promise.all([warmOfflinePages(), warmOfflineData()]);
        if (!errors && pages.cached === pages.total) {
          clearSnapshotWarnings();
          setMessage(sent
            ? (fa ? `${formatGrouped(sent, locale)} تراکنش همگام شد و اطلاعات آفلاین به‌روزرسانی شد.` : `${sent} transactions synced and offline data refreshed.`)
            : (fa ? "صفحات و اطلاعات آفلاین به‌روزرسانی شدند." : "Offline pages and data are refreshed."));
        } else {
          setMessage(fa ? "بعضی صفحات یا اطلاعات آماده نشد؛ بعداً دوباره تلاش کن." : "Some pages or data could not be cached. Try again later.");
        }
      }
    } catch { setMessage(fa ? "همگام‌سازی کامل نشد." : "Sync could not finish."); }
    finally { setBusy(false); }
  }
  return <section className="card mb-4 space-y-3 p-5">
    <div className="flex items-center gap-2">
      <CloudOff size={19} aria-hidden="true" />
      <h2 className="flex-1 font-semibold">{fa ? "حالت آفلاین" : "Offline mode"}</h2>
      <button type="button" role="switch" aria-checked={status.enabled} aria-label={fa ? "فعال کردن حالت آفلاین" : "Enable offline mode"}
        disabled={busy || !status.online || status.storageError}
        onClick={() => void toggle()} className={`relative h-7 w-12 shrink-0 rounded-full p-1 transition-colors disabled:opacity-50 ${status.enabled ? "bg-accent" : "bg-line"}`}>
        <span aria-hidden="true" className={`block h-5 w-5 rounded-full bg-card shadow-sm transition-transform ${status.enabled ? "translate-x-5 rtl:-translate-x-5" : ""}`} />
      </button>
    </div>
    <p className="muted text-xs leading-5">{fa ? "اطلاعات مالی روی همین دستگاه ذخیره می‌شود. فقط روی دستگاه شخصی فعال کن. ثبت هزینه، درآمد و انتقال در حالت آفلاین ممکن است؛ سایر تغییرات به اینترنت نیاز دارند." : "Financial data is stored on this device. Enable only on a personal device. Income, expenses and transfers can be queued; other changes require a connection."}</p>
    {status.enabled ? <button type="button" disabled={busy || !status.online} onClick={() => void sync()}
      className="flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-bg p-2 text-sm disabled:opacity-50">
      <RefreshCw size={16} aria-hidden="true" className={busy ? "animate-spin" : ""} /> {fa ? "همگام‌سازی و آماده‌سازی مجدد" : "Sync and refresh offline data"}
    </button> : null}
    {queue.length ? <div className="space-y-2" aria-label={fa ? "تراکنش‌های در انتظار" : "Pending transactions"}>
      {queue.map(row => <div key={row.id} className="space-y-1 rounded-lg bg-bg p-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate">{row.name}</span>
          <span className={row.status === "rejected" ? "text-danger" : "muted"}>{row.status === "rejected" ? (fa ? "نیاز به بررسی" : "Needs review") : (fa ? "در انتظار" : "Pending")}</span>
          {row.status === "rejected" ? <>
            <button type="button" aria-label={fa ? "تلاش مجدد" : "Retry"} disabled={!status.online || busy}
              onClick={async () => { await retryRejected(row.id); await sync(); }}><RefreshCw size={16} /></button>
            <button type="button" aria-label={fa ? "حذف از صف" : "Discard from queue"}
              onClick={async () => { if (window.confirm(fa ? "این تراکنش ردشده از صف حذف شود؟" : "Discard this rejected transaction?")) await discardRejected(row.id); }}><Trash2 size={16} /></button>
          </> : null}
        </div>
        {row.status === "rejected" ? <p className="text-[11px] text-danger/90">{rejectionReason(row.error, fa)}</p> : null}
      </div>)}
    </div> : null}
    {message ? <p role="status" className="muted text-xs">{message}</p> : null}
  </section>;
}
