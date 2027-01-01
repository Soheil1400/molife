"use client";

import { useState } from "react";
import { CUSTOM_TX_ICONS, TxIcon } from "@/component/tx-icon";
import { TRANSACTION_CATEGORY_ICONS } from "@/model/transaction-category";
import type { ManagedCatalogEntry } from "@/model/admin";
import { ConfirmDialog, actionButton, control } from "./admin-ui";

export function AdminCategoryEditor({ row, pending, error, onClose, onSave }: {
  row: ManagedCatalogEntry | null;
  pending: boolean;
  error?: string;
  onClose: () => void;
  onSave: (metadata: { fa: string; en: string; icon: string; color: string }) => void;
}) {
  const [fa, setFa] = useState(row?.fa ?? "");
  const [en, setEn] = useState(row?.en ?? "");
  const [icon, setIcon] = useState(row ? row.icon ?? "" : "wallet");
  const [color, setColor] = useState(row?.color ?? "#84cc16");
  return <ConfirmDialog title={row ? "ویرایش دسته" : "افزودن دسته"} pending={pending} error={error} onClose={onClose}
    onConfirm={() => { if (fa.trim() && en.trim()) onSave({ fa, en, icon, color }); }}>
    <div className="space-y-3">
      <label className="block">نام فارسی<input aria-label="نام فارسی" required maxLength={40} className={control + " w-full"} value={fa} onChange={e => setFa(e.target.value)} /></label>
      <label className="block">نام انگلیسی<input aria-label="نام انگلیسی" required dir="ltr" maxLength={40} className={control + " w-full"} value={en} onChange={e => setEn(e.target.value)} /></label>
      <div className="flex items-center gap-3">
        <TxIcon category={row?.id ?? ""} iconOverride={icon} colorOverride={color} colored size={42} />
        <label className="flex items-center gap-2">رنگ<input aria-label="رنگ دسته" type="color" value={color} onChange={e => setColor(e.target.value)} /></label>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {row && !row.id.startsWith("global-") && <button type="button" className={actionButton + (icon === "" ? " ring-1 ring-accent" : "")} aria-pressed={icon === ""} onClick={() => setIcon("")}>پیش‌فرض</button>}
        {TRANSACTION_CATEGORY_ICONS.map(([id, label]) => {
          const Icon = CUSTOM_TX_ICONS[id];
          return <button type="button" key={id} title={label} aria-label={label} aria-pressed={icon === id} className={actionButton + (icon === id ? " ring-1 ring-accent" : "")} onClick={() => setIcon(id)}><Icon size={20} /></button>;
        })}
      </div>
    </div>
  </ConfirmDialog>;
}
