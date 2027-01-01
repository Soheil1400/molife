"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Ban, CheckCircle2, ChevronLeft, KeyRound, Eye, EyeOff, Trash2 } from "lucide-react";
import type { AdminDetailRow, AdminPage, AdminUser, AdminUserDetails, UserSection } from "@/model/admin";
import { DEMO_EMAIL } from "@/utils/demo-profile";
import { useApp } from "@/component/providers";
import { Snackbar } from "@/component/snackbar";
import { AdminDetailIcon } from "./admin-detail-icon";
import { adminFetch, useAdminMutation, useAdminQuery } from "./admin-data";
import { actionButton, Busy, ConfirmDialog, control, dateFa, Empty, ErrorBox, numberFa, Pagination, SearchField, tableHead } from "./admin-ui";

const sections: { id: UserSection; label: string }[] = [
  { id: "bankAccounts", label: "حساب‌های بانکی" }, { id: "transactions", label: "تراکنش‌ها" },
  { id: "assets", label: "دارایی‌ها" }, { id: "loanPlans", label: "وام‌ها" }, { id: "installmentPlans", label: "اقساط خرید" },
  { id: "debts", label: "قرض و دین" }, { id: "transactionCategories", label: "دسته‌های شخصی" },
];

function lastSeen(value?: string | null) {
  if (!value) return "ثبت نشده";
  return new Date(value).toLocaleString("fa-IR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" });
}

function UserStatus({ user }: { user: AdminUser }) {
  const state = user.isAdmin ? ["مدیر", "bg-accent/15 text-ink"] : user.email === DEMO_EMAIL ? ["دمو", "bg-info/10 text-info"]
    : user.disabledAt ? ["تعلیق شده", "bg-danger/10 text-danger"] : ["فعال", "bg-income/10 text-income"];
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${state[1]}`}><span className="size-1.5 rounded-full bg-current" />{state[0]}</span>;
}

export function AdminUsersView({ onSelect }: { onSelect: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const query = useAdminQuery<AdminPage<AdminUser>>({ view: "users", q: search, filter, page });
  return <section className="card overflow-hidden">
    <div className="flex items-center gap-3 border-b border-line p-4">
      <SearchField value={search} onChange={value => { setSearch(value); setPage(0); }} placeholder="جست‌وجوی نام یا ایمیل کاربر" />
      <select className={control} aria-label="فیلتر وضعیت" value={filter} onChange={event => { setFilter(event.target.value); setPage(0); }}>
        <option value="all">همه کاربران</option><option value="active">فعال</option><option value="suspended">تعلیق شده</option><option value="admin">ادمین</option>
      </select>
    </div>
    {query.isError ? <ErrorBox message={query.error.message} retry={() => void query.refetch()} /> : query.isPending ? <Busy /> :
      <>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className={tableHead}><tr><th className="px-5 py-3 text-start">کاربر</th><th className="px-3 py-3 text-start">وضعیت</th><th className="px-3 py-3 text-start">تاریخ عضویت</th><th className="px-3 py-3 text-start">آخرین فعالیت آنلاین</th><th className="px-3 py-3 text-start">حساب‌ها</th><th className="px-3 py-3 text-start">تراکنش‌ها</th><th className="px-5 py-3 text-left" style={{ textAlign: "left", width: "1%", whiteSpace: "nowrap" }}>عملیات</th></tr></thead>
            <tbody className="divide-y divide-line">
              {query.data.rows.map(user => <tr key={user.id} className="hover:bg-bg/40">
                <td className="px-5 py-3"><div className="flex items-center gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-base font-bold text-ink">{user.name.slice(0, 1)}</div>
                  <div><p className="font-semibold">{user.name} {user.lastName}</p><p className="text-xs text-muted" dir="ltr">{user.email}</p></div>
                </div></td>
                <td className="px-3 py-3"><UserStatus user={user} /></td>
                <td className="px-3 py-3 whitespace-nowrap text-xs text-muted">{dateFa(user.createdAt)}</td>
                <td className="px-3 py-3 whitespace-nowrap text-xs text-muted">{lastSeen(user.lastSeenAt)}</td><td className="px-3 py-3 tabular-nums">{numberFa(user._count.bankAccounts)}</td>
                <td className="px-3 py-3 tabular-nums">{numberFa(user._count.transactions)}</td>
                <td className="px-5 py-3 text-left whitespace-nowrap" style={{ textAlign: "left" }}><button className={actionButton} onClick={() => onSelect(user.id)}>مشاهده حساب <ChevronLeft size={15} /></button></td>
              </tr>)}
            </tbody>
          </table>
        </div>
        {!query.data.rows.length && <Empty text="کاربری در این فیلتر پیدا نشد." />}
        <Pagination page={page} count={query.data.count} onChange={setPage} />
      </>}
  </section>;
}

export function AdminUserView({ id, onBack }: { id: string; onBack: () => void }) {
  const { hideBalances, setHideBalances } = useApp();
  const [section, setSection] = useState<UserSection>("bankAccounts");
  const [page, setPage] = useState(0);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordPending, setPasswordPending] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  useEffect(() => {
    if (!passwordSaved) return;
    const timer = setTimeout(() => setPasswordSaved(false), 3500);
    return () => clearTimeout(timer);
  }, [passwordSaved]);
  const [passwordError, setPasswordError] = useState<string>();
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [confirm, setConfirm] = useState<"suspend" | "restore" | "deleteUser" | null>(null);
  const query = useAdminQuery<{ user: AdminUserDetails; rows: AdminDetailRow[]; count: number }>({ view: "user", id, section, page });
  const mutation = useAdminMutation();
  const user = query.data?.user;
  const passwordValid = password.length >= 12 && new TextEncoder().encode(password).length <= 72 && Boolean(password.trim()) && password === passwordConfirm;
  async function savePassword() {
    if (!passwordValid || passwordPending) return;
    setPasswordPending(true);
    setPasswordError(undefined);
    try {
      await adminFetch({}, { action: "resetPassword", id, password });
      setPasswordOpen(false); setPassword(""); setPasswordConfirm(""); setPasswordSaved(true);
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "تغییر رمز ناموفق بود.");
    } finally { setPasswordPending(false); }
  }
  function change(action: "suspend" | "restore" | "deleteUser", confirmation?: string) {
    mutation.mutate({ action, id, confirmation }, { onSuccess: () => { setConfirm(null); if (action === "deleteUser") onBack(); } });
  }
  return <div className="space-y-4">
    {passwordSaved && <Snackbar snack={{ text: "رمز عبور تغییر کرد.", tone: "ok" }} />}
    <button className={actionButton} onClick={onBack}><ArrowRight size={16} /> همه کاربران</button>
    {query.isError ? <ErrorBox message={query.error.message} retry={() => void query.refetch()} /> : query.isPending || !user ? <Busy /> : <>
      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid size-16 place-items-center rounded-2xl bg-accent/15 text-2xl font-bold">{user.name.slice(0, 1)}</div>
            <div><div className="flex items-center gap-3"><h2 className="text-xl font-bold">{user.name} {user.lastName}</h2><UserStatus user={user} /></div>
              <p dir="ltr" className="mt-1 text-sm text-muted">{user.email}</p>
            </div>
          </div>
          {!user.isAdmin && user.email !== DEMO_EMAIL && <div className="flex items-center gap-2">
            <button className={actionButton} disabled={mutation.isPending} onClick={() => { mutation.reset(); setPassword(""); setPasswordConfirm(""); setPasswordError(undefined); setPasswordOpen(true); }}><KeyRound size={16} /> تغییر رمز</button>
            {user.disabledAt ? <>
              <button className={actionButton} disabled={mutation.isPending} onClick={() => { mutation.reset(); setConfirm("restore"); }}><CheckCircle2 size={16} /> فعال‌سازی</button>
              <button className={`${actionButton} text-danger`} disabled={mutation.isPending} onClick={() => { mutation.reset(); setConfirm("deleteUser"); }}><Trash2 size={16} /> حذف حساب</button>
            </> : <button className={`${actionButton} text-danger`} disabled={mutation.isPending} onClick={() => { mutation.reset(); setConfirm("suspend"); }}><Ban size={16} /> تعلیق حساب</button>}
          </div>}
        </div>
        <div className="mt-5 grid grid-cols-5 gap-3 border-t border-line pt-4">
          {[["عضویت", dateFa(user.createdAt)], ["آخرین فعالیت آنلاین", lastSeen(user.lastSeenAt)], ["شغل", user.job || "—"], ["سن", user.age ? numberFa(user.age) : "—"], ["هدف مالی", user.goalTitle || (user.goalAmount != null ? (hideBalances ? "••••" : numberFa(user.goalAmount) + " تومان") : "—")]].map(([label, value]) => <div key={label} className="rounded-xl bg-bg p-3"><p className="mb-1 text-xs text-muted">{label}</p><p className="text-sm font-semibold">{value}</p></div>)}
        </div>
      </section>
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-line px-5 pt-4">
          <div className="flex flex-wrap gap-1">
            {sections.map(item => <button key={item.id} aria-pressed={section === item.id} onClick={() => { setSection(item.id); setPage(0); }}
              className={`flex items-center gap-2 border-b-2 px-2.5 py-3 text-xs font-semibold ${section === item.id ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}>
              {item.label}<span className="rounded-full bg-bg px-1.5 py-0.5 text-[10px]">{numberFa(user._count[item.id])}</span>
            </button>)}
          </div>
          <button className={actionButton} aria-label={hideBalances ? "نمایش مبالغ" : "مخفی کردن مبالغ"} aria-pressed={hideBalances} onClick={() => setHideBalances(!hideBalances)}>{hideBalances ? <EyeOff size={17} /> : <Eye size={17} />}</button>
        </div>
        <table className="w-full text-start text-sm">
          <thead className={tableHead}><tr><th className="px-5 py-3 text-start">عنوان</th><th className="px-3 py-3 text-start">جزئیات</th><th className="px-3 py-3 text-start">{section === "assets" ? "قیمت ثبت‌شده" : "مبلغ (تومان)"}</th><th className="px-3 py-3 text-start">تاریخ</th><th className="px-5 py-3 text-start">وضعیت</th></tr></thead>
          <tbody className="divide-y divide-line">
            {query.data.rows.map(row => <tr key={row.id} className="hover:bg-bg/40">
              <td className="px-5 py-3 font-semibold"><div className="flex items-center gap-3">
                {row.visual && <span className="shrink-0" style={{ flexShrink: 0 }}><AdminDetailIcon visual={row.visual} /></span>}
                <span>{row.name}</span>
              </div></td><td className="px-3 py-3 text-xs text-muted">{hideBalances && (section === "assets" || section === "loanPlans") ? "••••" : row.secondary}</td>
              <td className="px-3 py-3 font-semibold tabular-nums">{row.amount == null ? "—" : hideBalances ? "••••" : numberFa(row.amount)}</td>
              <td className="px-3 py-3 text-xs text-muted">{row.date ?? "—"}</td><td className="px-5 py-3 text-xs text-muted">{row.status ?? "—"}</td>
            </tr>)}
          </tbody>
        </table>
        {!query.data.rows.length && <Empty text="اطلاعاتی در این بخش ثبت نشده است." />}
        <Pagination page={page} count={query.data.count} onChange={setPage} />
      </section>
      <p className="text-xs text-muted">سوابق مالی در این صفحه فقط خواندنی هستند. مشاهده جزئیات حساب در گزارش فعالیت مدیر ثبت می‌شود.</p>
    </>}
    {passwordOpen && user && <ConfirmDialog title="تغییر رمز عبور کاربر" pending={passwordPending} error={passwordError} confirmDisabled={!passwordValid} positive
      onClose={() => { setPasswordOpen(false); setPassword(""); setPasswordConfirm(""); }}
      onConfirm={savePassword}>
      <p>رمز جدید را فقط به صاحب حساب بدهید. نشست‌های قبلی کاربر پس از ذخیره باطل می‌شوند.</p>
      <label className="block mt-2">رمز جدید<input className={control + " w-full"} type="password" autoComplete="new-password" required disabled={passwordPending} minLength={12} value={password} onChange={e => setPassword(e.target.value)} /></label>
      <label className="block mt-2">تکرار رمز<input className={control + " w-full"} type="password" autoComplete="new-password" required disabled={passwordPending} minLength={12} value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)} /></label>
      {!passwordValid && <p className="mt-2 text-xs text-muted">حداقل ۱۲ کاراکتر، حداکثر ۷۲ بایت؛ دو رمز باید یکسان باشند.</p>}
    </ConfirmDialog>}
    {confirm && user && <ConfirmDialog title={confirm === "suspend" ? "تعلیق حساب کاربر" : confirm === "restore" ? "فعال‌سازی حساب" : "حذف دائمی کاربر"}
      confirmation={confirm === "deleteUser" ? user.email : undefined} pending={mutation.isPending} error={mutation.error?.message} onClose={() => setConfirm(null)}
      onConfirm={confirmation => change(confirm, confirmation)}>
      {confirm === "suspend" ? "ورود و نشست‌های آنلاین کاربر مسدود می‌شوند. اطلاعات مالی کاربر حذف نخواهد شد."
        : confirm === "restore" ? "کاربر پس از فعال‌سازی می‌تواند دوباره وارد حساب خود شود."
        : "تمام سوابق مالی، حساب‌ها، دارایی‌ها، وام‌ها و تراکنش‌های این کاربر از دیتابیس حذف خواهند شد. این عملیات قابل بازگشت نیست."}
    </ConfirmDialog>}
  </div>;
}
