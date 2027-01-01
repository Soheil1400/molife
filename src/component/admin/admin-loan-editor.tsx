"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { COLLATERAL_CATEGORIES, COLLATERAL_KEYS } from "@/utils/collateral-loans";
import { collateralFields, type LoanEdit, type Words } from "@/utils/loan-catalog-edits";
import { actionButton, control, iconButton, primary } from "./admin-ui";
import styles from "./admin-category-editor.module.css";

const fields = { amount: "مبلغ", rate: "سود", term: "مدت بازپرداخت", ltv: "نسبت وام به وثیقه", fees: "کارمزد", collateral: "نوع وثیقه", notes: "شرایط و توضیحات", name: "نام طرح" } as const;

function Bilingual({ label, value, onChange, long = false, required = false }: { label: string; value: Words; onChange: (value: Words) => void; long?: boolean; required?: boolean }) {
  const Input = long ? "textarea" : "input";
  return <div className={styles.names}>{(["fa", "en"] as const).map(lang => <label key={lang} className="text-xs text-muted">
    {label} ({lang === "fa" ? "فارسی" : "انگلیسی"})
    <Input className={control + " w-full"} dir={lang === "fa" ? "rtl" : "ltr"} required={required} maxLength={long ? 3000 : 500} value={value[lang]} onChange={e => onChange({ ...value, [lang]: e.target.value })} />
  </label>)}</div>;
}

export function AdminLoanEditor({ initial, pending, error, onClose, onSave }: { initial: LoanEdit; pending: boolean; error?: string; onClose: () => void; onSave: (value: LoanEdit) => void }) {
  const [draft, setDraft] = useState(initial);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const dialog = ref.current; dialog?.showModal(); return () => dialog?.close(); }, []);
  const title = draft.type === "category" ? "ویرایش دسته وام وثیقه‌ای" : "جزئیات و ویرایش وام";
  return <dialog ref={ref} dir="rtl" aria-label={title} className={styles.dialog} style={{ width: "min(640px, calc(100vw - 32px))" }}
    onCancel={e => { e.preventDefault(); if (!pending) onClose(); }}>
    <div className="mb-3 flex items-center justify-between"><h2 className="text-base font-bold">{title}</h2><button type="button" aria-label="بستن" className={iconButton} disabled={pending} onClick={onClose}><X size={17} /></button></div>
    <form className={styles.form} onSubmit={event => { event.preventDefault(); if (!pending) onSave(draft); }}>
      <fieldset className={styles.form} disabled={pending}>
        {draft.type === "category" ? <Bilingual label="نام دسته" value={draft} required onChange={value => setDraft({ ...draft, ...value })} /> :
          draft.type === "bank" ? <>
            <Bilingual label="نام طرح" required value={{ fa: draft.titleFa, en: draft.titleEn }} onChange={value => setDraft({ ...draft, titleFa: value.fa, titleEn: value.en })} />
            <div className={styles.names}>
              <label className="text-xs text-muted">نوع قرارداد<select className={control + " w-full"} value={draft.kind} onChange={e => setDraft({ ...draft, kind: e.target.value as typeof draft.kind })}><option value="qard">قرض‌الحسنه</option><option value="murabaha">مرابحه</option><option value="choice">انتخابی</option></select></label>
              <label className="text-xs text-muted">نرخ سود / کارمزد (%)<input type="number" required min={0} max={1000} step="any" dir="ltr" className={control} value={Number.isNaN(draft.rate) ? "" : draft.rate} onChange={e => setDraft({ ...draft, rate: e.target.valueAsNumber })} /></label>
            </div>
            <Bilingual label="شرایط و توضیحات" long value={{ fa: draft.noteFa, en: draft.noteEn }} onChange={value => setDraft({ ...draft, noteFa: value.fa, noteEn: value.en })} />
          </> : <>
            <Bilingual label="نام طرح" value={draft.name} required onChange={value => setDraft({ ...draft, name: value })} />
            <fieldset className="flex flex-wrap gap-3 rounded-lg border border-line p-3"><legend className="text-xs text-muted">دسته‌های وثیقه</legend>
              {COLLATERAL_KEYS.map(id => <label key={id} className="flex items-center gap-1 text-xs"><input type="checkbox" checked={draft.categories.includes(id)} onChange={e => setDraft({ ...draft, categories: e.target.checked ? [...draft.categories, id] : draft.categories.filter(category => category !== id) })} />{COLLATERAL_CATEGORIES[id].fa}</label>)}
            </fieldset>
            <div className={styles.names}>
              <label className="text-xs text-muted">نوع وام<select className={control + " w-full"} value={draft.kind} onChange={e => setDraft({ ...draft, kind: e.target.value as typeof draft.kind })}><option value="cash">نقدی</option><option value="crypto">رمزارزی</option><option value="mixed">ترکیبی</option></select></label>
              <label className="text-xs text-muted">نوع منبع<select className={control + " w-full"} value={draft.evidence} onChange={e => setDraft({ ...draft, evidence: e.target.value as typeof draft.evidence })}><option value="provider">ارائه‌دهنده</option><option value="report">گزارش</option><option value="document">سند تأییدنشده</option></select></label>
            </div>
            {collateralFields.map(field => <Bilingual key={field} label={fields[field]} value={draft[field]} onChange={value => setDraft({ ...draft, [field]: value })} />)}
            <Bilingual label={fields.notes} value={draft.notes} long onChange={value => setDraft({ ...draft, notes: value })} />
            <label className="text-xs text-muted">لینک منبع (HTTPS)<input type="url" dir="ltr" className={control + " w-full"} value={draft.source} onChange={e => setDraft({ ...draft, source: e.target.value })} /></label>
          </>}
      </fieldset>
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
      <div className="flex gap-2 justify-end border-t border-line pt-3"><button type="button" className={actionButton} disabled={pending} onClick={onClose}>انصراف</button><button type="submit" className={primary} disabled={pending || (draft.type === "collateral" && !draft.categories.length)}>{pending ? "در حال ذخیره…" : "ذخیره"}</button></div>
    </form>
  </dialog>;
}
