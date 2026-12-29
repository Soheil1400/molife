"use client";
import { useSyncExternalStore } from "react";
import Link from "next/link";
import { WifiOff, CloudUpload, AlertTriangle } from "lucide-react";
import { useApp } from "@/component/providers";
import { getOfflineStatus, getServerOfflineStatus, subscribeOffline } from "@/utils/offline/session";
import { getQueue, getServerQueue, subscribeQueue } from "@/utils/offline/queue";
import { formatGrouped } from "@/utils/format";

export function useOfflineStatus() {
  return useSyncExternalStore(subscribeOffline, getOfflineStatus, getServerOfflineStatus);
}
export function useOfflineQueue() {
  return useSyncExternalStore(subscribeQueue, getQueue, getServerQueue);
}
export function OfflineStatusBar() {
  const { locale } = useApp();
  const fa = locale === "fa";
  const status = useOfflineStatus();
  const queue = useOfflineQueue();
  const rejectedCount = queue.filter(row => row.status === "rejected").length;
  const pendingCount = queue.length - rejectedCount;
  if (status.online && !queue.length && !status.storageError && !status.cached && !status.missing) return null;
  const Icon = !status.online ? WifiOff : status.storageError || rejectedCount > 0 ? AlertTriangle : CloudUpload;
  return (
    <div role="status" className="mx-4 mt-2 flex shrink-0 items-center gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2 text-xs">
      <Icon size={17} className="shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {(!status.online || status.cached) ? <p className="font-semibold">{!status.online ? (fa ? "آفلاین · آخرین اطلاعات ذخیره‌شده" : "Offline · last saved data") : (fa ? "بخشی از اطلاعات از آخرین نسخه ذخیره‌شده است" : "Some data is from the last saved snapshot")}</p> : null}
        {pendingCount > 0 ? <p>{formatGrouped(pendingCount, locale)} {fa ? "تراکنش در صف؛ هنوز در مانده لحاظ نشده" : "queued transactions; not included in confirmed balances"}</p> : null}
        {rejectedCount > 0 ? <p className="font-semibold text-danger">{formatGrouped(rejectedCount, locale)} {fa ? "تراکنش نیاز به بررسی دارد؛ همگام‌سازی متوقف است" : "transactions need review; sync is paused"}</p> : null}
        {status.missing ? <p className="muted">{fa ? "بعضی اطلاعات ذخیره نشده‌اند؛ اعداد خالی تأییدشده نیستند." : "Some data is not cached; empty values are unconfirmed."}</p> : null}
        {status.storageError ? <p className="muted">{fa ? "ذخیره محلی در دسترس نیست یا فضای دستگاه کافی نیست." : "Local storage is unavailable or full."}</p> : null}
      </div>
      <Link href="/profile" className="shrink-0 font-semibold underline">{fa ? "جزئیات" : "Details"}</Link>
    </div>
  );
}
