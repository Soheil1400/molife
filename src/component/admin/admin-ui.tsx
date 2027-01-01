"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, RotateCw, Search, X } from "lucide-react";
import type { CatalogState } from "@/model/admin";

export const control = "rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus-visible:border-accent disabled:opacity-50";
export const actionButton = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-bg px-3 py-2 text-xs font-semibold text-ink hover:bg-line disabled:opacity-40";
export const iconButton = "grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-bg text-ink hover:bg-line disabled:opacity-35";
export const primary = "accent-btn inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-40";
export const tableHead = "border-b border-line bg-bg/70 text-start text-xs font-semibold text-muted";

export function numberFa(value: number | string | bigint) {
  try {
    if (typeof value === "string" && /^-?\d+$/.test(value)) return BigInt(value).toLocaleString("fa-IR");
    return typeof value === "bigint" ? value.toLocaleString("fa-IR") : Number(value).toLocaleString("fa-IR", { maximumFractionDigits: 4 });
  } catch { return "—"; }
}
export function dateFa(value: string) {
  return new Date(value).toLocaleDateString("fa-IR", { dateStyle: "medium", timeZone: "Asia/Tehran" });
}
export function StateBadge({ state }: { state: CatalogState }) {
  const variants = {
    visible: ["نمایش", "bg-income/10 text-income"],
    hidden: ["مخفی", "bg-warning/10 text-warning"],
    archived: ["آرشیو", "bg-danger/10 text-danger"],
  };
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${variants[state][1]}`}>
    <span className="size-1.5 rounded-full bg-current" />{variants[state][0]}
  </span>;
}
export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <label className="relative block min-w-56 flex-1">
    <Search size={17} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
    <input type="search" aria-label={placeholder} placeholder={placeholder} value={value}
      onChange={event => onChange(event.target.value)} className={`${control} w-full py-2.5 ps-10`} />
  </label>;
}
export function Empty({ text = "موردی پیدا نشد." }: { text?: string }) {
  return <div className="p-12 text-center text-sm text-muted">{text}</div>;
}
export function Busy() {
  return <div className="card flex min-h-40 items-center justify-center gap-2 p-8 text-sm text-muted"><RotateCw size={17} className="animate-spin" /> در حال دریافت اطلاعات…</div>;
}
export function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  return <div role="alert" className="card flex items-center justify-between gap-3 p-4 text-sm text-danger">
    {message}{retry ? <button className={actionButton} onClick={retry}>تلاش مجدد</button> : null}
  </div>;
}
export function Pagination({ page, count, onChange, size = 25 }: { page: number; count: number; size?: number; onChange: (page: number) => void }) {
  const max = Math.max(0, Math.ceil(count / size) - 1);
  return <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs text-muted">
    <span>{count ? `${numberFa(Math.min(count, page * size + 1))} تا ${numberFa(Math.min(count, (page + 1) * size))} از ${numberFa(count)}` : "۰ مورد"}</span>
    <div className="flex items-center gap-2">
      <button className={iconButton} onClick={() => onChange(page - 1)} disabled={page === 0} aria-label="صفحه قبل"><ChevronRight size={16} /></button>
      <span>صفحه {numberFa(page + 1)} از {numberFa(max + 1)}</span>
      <button className={iconButton} onClick={() => onChange(page + 1)} disabled={page >= max} aria-label="صفحه بعد"><ChevronLeft size={16} /></button>
    </div>
  </div>;
}
export function SortButtons({ canUp, canDown, pending, move }: { canUp: boolean; canDown: boolean; pending: boolean; move: (direction: "up" | "down") => void }) {
  return <div className="flex gap-1">
    <button className={iconButton} disabled={!canUp || pending} aria-label="انتقال به بالا" title="انتقال به بالا" onClick={() => move("up")}><ArrowUp size={15} /></button>
    <button className={iconButton} disabled={!canDown || pending} aria-label="انتقال به پایین" title="انتقال به پایین" onClick={() => move("down")}><ArrowDown size={15} /></button>
  </div>;
}
export function ConfirmDialog({ title, children, confirmation, pending, error, onClose, onConfirm }: {
  title: string; children: ReactNode; confirmation?: string; pending: boolean; error?: string;
  onClose: () => void; onConfirm: (value?: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState("");
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return <dialog ref={ref} dir="rtl" aria-label={title} className="card fixed inset-0 m-auto w-[440px] max-w-[95vw] p-6 text-ink backdrop:bg-black/50"
    onCancel={event => { event.preventDefault(); if (!pending) onClose(); }}>
    <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2><button className={iconButton} onClick={onClose} disabled={pending} aria-label="بستن"><X size={17} /></button></div>
    <form className="space-y-4" onSubmit={event => { event.preventDefault(); if (!pending && (!confirmation || value === confirmation)) onConfirm(value); }}>
      <div className="text-sm leading-7 text-muted">{children}</div>
      {confirmation && <label className="block space-y-2 text-sm">برای تأیید، ایمیل کاربر را دقیق وارد کنید:
        <span className="block select-text text-ink" dir="ltr">{confirmation}</span>
        <input dir="ltr" className={`${control} w-full`} value={value} onChange={event => setValue(event.target.value)} required autoComplete="off" />
      </label>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className={actionButton} onClick={onClose} disabled={pending}>انصراف</button>
        <button type="submit" className="rounded-xl bg-danger px-4 py-2 text-sm font-bold text-accent-ink disabled:opacity-40" disabled={pending || Boolean(confirmation && value !== confirmation)}>{pending ? "در حال ذخیره…" : "تأیید"}</button>
      </div>
    </form>
  </dialog>;
}
