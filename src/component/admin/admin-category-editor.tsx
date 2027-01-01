"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { CUSTOM_TX_ICONS, TxIcon } from "@/component/tx-icon";
import { GLOBAL_TRANSACTION_CATEGORY_ICONS } from "@/model/transaction-category";
import { categoryColor } from "@/utils/category-colors";
import type { ManagedCatalogEntry } from "@/model/admin";
import { actionButton, control, iconButton, primary } from "./admin-ui";
import styles from "./admin-category-editor.module.css";

const presetColors = [
  "#ef4444", "#f87171", "#e11d48", "#f43f5e", "#ec4899", "#f472b6", "#db2777", "#a855f7", "#c084fc", "#8b5cf6",
  "#6366f1", "#818cf8", "#2563eb", "#3b82f6", "#38bdf8", "#0ea5e9", "#0891b2", "#06b6d4", "#2dd4bf", "#14b8a6",
  "#0f766e", "#059669", "#10b981", "#34d399", "#16a34a", "#22c55e", "#65a30d", "#84cc16", "#a3e635", "#c6f54d",
  "#eab308", "#facc15", "#f59e0b", "#d97706", "#f97316", "#fb923c", "#a16207", "#92400e", "#64748b", "#94a3b8",
];

export function AdminCategoryEditor({ row, pending, error, onClose, onSave }: {
  row: ManagedCatalogEntry | null;
  pending: boolean;
  error?: string;
  onClose: () => void;
  onSave: (metadata: { fa: string; en: string; icon: string; color: string }) => void;
}) {
  const isBuiltIn = Boolean(row && !row.id.startsWith("global-"));
  const defaultColor = isBuiltIn && row ? categoryColor(row.id) : "#84cc16";
  const defaultIcon = isBuiltIn ? "" : "wallet";
  const [fa, setFa] = useState(row?.fa ?? "");
  const [en, setEn] = useState(row?.en ?? "");
  const [icon, setIcon] = useState(row?.icon ?? defaultIcon);
  const [color, setColor] = useState(row?.color ?? defaultColor);
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return <dialog ref={ref} dir="rtl" aria-labelledby={titleId} className={styles.dialog}
    onCancel={event => { event.preventDefault(); if (!pending) onClose(); }}>
    <div className="mb-3 flex items-center justify-between">
      <h2 id={titleId} className="text-base font-bold">{row ? "ویرایش دسته" : "افزودن دسته"}</h2>
      <button type="button" className={iconButton} aria-label="بستن" disabled={pending} onClick={onClose}><X size={16} /></button>
    </div>
    <form className={styles.form} onSubmit={event => {
      event.preventDefault();
      if (!pending && fa.trim() && en.trim()) onSave({ fa: fa.trim(), en: en.trim(), icon, color });
    }}>
      <fieldset disabled={pending} className={styles.form}>
        <div className={styles.names}>
          <label className="text-xs text-muted">نام فارسی<input aria-label="نام فارسی" required maxLength={40} className={control} value={fa} onChange={e => setFa(e.target.value)} /></label>
          <label className="text-xs text-muted">نام انگلیسی<input aria-label="نام انگلیسی" required dir="ltr" maxLength={40} className={control} value={en} onChange={e => setEn(e.target.value)} /></label>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-line bg-bg p-2">
          <TxIcon category={row?.id ?? ""} iconOverride={icon} colorOverride={color} colored size={40} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{fa || "نام دسته"}</p>
            <p className="truncate text-xs text-muted" dir="ltr">{en}</p>
          </div>
        </div>
        <section aria-label="رنگ دسته">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold">رنگ</h3>
            <div className="flex items-center gap-2">
              <button type="button" className={actionButton} onClick={() => setColor(defaultColor)}>رنگ پیش‌فرض</button>
              <label className="flex items-center gap-1 text-xs text-muted">دلخواه <input aria-label="رنگ دلخواه" type="color" value={color} onChange={event => setColor(event.target.value)} style={{ width: 26, height: 25 }} /></label>
            </div>
          </div>
          <div className={styles.colorGrid}>
            {presetColors.map(value => <button type="button" key={value} aria-label={`رنگ ${value}`} title={value} aria-pressed={color === value} className={styles.swatch}
              style={{ backgroundColor: value }} onClick={() => setColor(value)}>
              {color === value && <Check size={15} aria-hidden="true" style={{ color: "#fff", filter: "drop-shadow(0 1px 2px #000)" }} />}
            </button>)}
          </div>
        </section>
        <section aria-label="آیکون دسته">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold">آیکون</h3>
            <button type="button" className={actionButton} onClick={() => setIcon(defaultIcon)}>آیکون پیش‌فرض</button>
          </div>
          <div className={styles.iconGrid}>
            {GLOBAL_TRANSACTION_CATEGORY_ICONS.map(([id, label]) => {
              const Icon = CUSTOM_TX_ICONS[id];
              return <button type="button" key={id} title={label} aria-label={label} aria-pressed={icon === id} className={styles.icon} onClick={() => setIcon(id)}><Icon size={18} aria-hidden="true" /></button>;
            })}
          </div>
        </section>
      </fieldset>
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
      <div className="flex items-center justify-end gap-2 border-t border-line pt-3">
        <button type="button" className={actionButton} onClick={onClose} disabled={pending}>انصراف</button>
        <button type="submit" className={primary} disabled={pending || !fa.trim() || !en.trim()}>{pending ? "در حال ذخیره…" : "ذخیره"}</button>
      </div>
    </form>
  </dialog>;
}
