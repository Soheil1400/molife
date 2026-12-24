"use client";
import { Bell, BellOff } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { Locale } from "@/model/constants";
import { disablePush, enablePush, pushEnabled, pushError } from "@/utils/web-push-client";

export function PushSettings({ locale }: { locale: Locale }) {
  const fa = locale === "fa";
  const client = useQueryClient();
  const { data: enabled, isPending } = useQuery({ queryKey: ["push-enabled"], queryFn: pushEnabled, staleTime: 0 });
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function toggle() {
    setPending(true); setMessage("");
    try {
      if (enabled) await disablePush(); else await enablePush(locale);
      client.setQueryData(["push-enabled"], !enabled);
    } catch (error) { setMessage(pushError(error, locale)); }
    finally { setPending(false); }
  }
  return <section className="card mb-4 space-y-3 p-5">
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">{enabled ? <Bell size={18} className="text-income" /> : <BellOff size={18} />}<h2 className="font-semibold">{fa ? "اعلان‌ها" : "Notifications"}</h2></div>
      <button type="button" onClick={toggle} disabled={pending || isPending} aria-pressed={Boolean(enabled)}
        className={`rounded-lg px-3 py-2 text-xs font-semibold ${enabled ? "text-income bg-bg" : "accent-btn"}`}>
        {pending ? (fa ? "در حال انجام…" : "Working…") : enabled ? (fa ? "فعال · غیرفعال کردن" : "On · Disable") : (fa ? "فعال کردن" : "Enable")}
      </button>
    </div>
    <p className="muted text-xs">{fa ? "اعلان یادآور قیمت و سررسید وام (سه روز قبل و روز سررسید)." : "Price alerts and loan reminders (three days before and on the due date)."}</p>
    {message ? <p role="status" className="text-xs text-danger">{message}</p> : null}
  </section>;
}
