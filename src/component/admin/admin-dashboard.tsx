"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Archive, ArrowUpLeft, Banknote, BookOpen, ChartNoAxesCombined, CircleDollarSign, Coins, Folder, Landmark, LayoutDashboard, ListChecks, LogOut, Moon, ShieldCheck, Sun, Users, Wallet } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { BrandLogo } from "@/component/brand-logo";
import { useApp } from "@/component/providers";
import { endOfflineSession } from "@/utils/offline/session";
import type { AdminAuditEntry, AdminOverview, AdminPage, CatalogScope } from "@/model/admin";
import { AdminCatalogView } from "./admin-catalog-view";
import { AdminUserView, AdminUsersView } from "./admin-users-view";
import { useAdminQuery } from "./admin-data";
import { actionButton, Busy, dateFa, Empty, ErrorBox, iconButton, numberFa, Pagination, tableHead } from "./admin-ui";

const nav = [
  { title: "مدیریت", items: [
    { id: "overview", label: "داشبورد", icon: LayoutDashboard },
    { id: "users", label: "کاربران", icon: Users },
  ] },
  { title: "اطلاعات برنامه", items: [
    { id: "expenseCategory", label: "دسته‌های هزینه", icon: Folder },
    { id: "incomeCategory", label: "دسته‌های درآمد", icon: CircleDollarSign },
    { id: "bank", label: "بانک‌ها و حساب‌ها", icon: Landmark },
    { id: "loanOffer", label: "راهنمای وام بانکی", icon: Banknote },
    { id: "collateralCategory", label: "دسته‌های وام وثیقه‌ای", icon: ListChecks },
    { id: "collateralOffer", label: "وام‌های وثیقه‌ای", icon: BookOpen },
    { id: "marketCategory", label: "دسته‌های بازار", icon: Folder },
    { id: "marketItem", label: "نمادهای بازار", icon: ChartNoAxesCombined },
  ] },
  { title: "سیستم", items: [{ id: "audit", label: "گزارش فعالیت مدیر", icon: Activity }] },
] as const;
type View = "overview" | "users" | "audit" | CatalogScope;
const auditActions: Record<string, string> = {
  viewUser: "مشاهده جزئیات کاربر", suspend: "تعلیق کاربر", restore: "فعال‌سازی کاربر", deleteUser: "حذف کاربر",
  resetPassword: "تغییر رمز کاربر", editLoan: "ویرایش اطلاعات وام", createCategory: "افزودن دسته", editCategory: "ویرایش دسته", visible: "نمایش مورد", hidden: "مخفی کردن مورد", archived: "آرشیو مورد", reorder: "تغییر ترتیب",
};

function AuditTable({ rows }: { rows: AdminAuditEntry[] }) {
  return <><table className="w-full text-start text-sm"><thead className={tableHead}><tr>
    <th className="px-5 py-3 text-start">فعالیت</th><th className="px-3 py-3 text-start">مورد</th><th className="px-3 py-3 text-start">شناسه مدیر</th><th className="px-5 py-3 text-start">زمان</th>
  </tr></thead><tbody className="divide-y divide-line">{rows.map(row => <tr key={row.id}>
    <td className="px-5 py-3 font-semibold">{auditActions[row.action] ?? row.action}</td>
    <td className="px-3 py-3 text-xs text-muted" dir="ltr">{row.target}</td>
    <td className="px-3 py-3 text-xs text-muted" dir="ltr">{row.actorId}</td>
    <td className="px-5 py-3 whitespace-nowrap text-xs text-muted">{dateFa(row.createdAt)} · {new Date(row.createdAt).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tehran" })}</td>
  </tr>)}</tbody></table>{!rows.length && <Empty text="هنوز فعالیتی ثبت نشده است." />}</>;
}

function AuditView() {
  const [page, setPage] = useState(0);
  const query = useAdminQuery<AdminPage<AdminAuditEntry>>({ view: "audit", page });
  if (query.isError) return <ErrorBox message={query.error.message} retry={() => void query.refetch()} />;
  if (query.isPending) return <Busy />;
  return <section className="card overflow-hidden"><AuditTable rows={query.data.rows} /><Pagination page={page} count={query.data.count} onChange={setPage} /></section>;
}

function Overview({ navigate }: { navigate: (view: View) => void }) {
  const query = useAdminQuery<AdminOverview>({ view: "overview" });
  if (query.isError) return <ErrorBox message={query.error.message} retry={() => void query.refetch()} />;
  if (query.isPending) return <Busy />;
  const data = query.data;
  const cards = [
    { label: "کاربران واقعی", value: data.users, icon: Users, note: `${numberFa(data.activeUsers)} فعال · ${numberFa(data.suspendedUsers)} تعلیق شده`, view: "users" },
    { label: "حساب‌های بانکی", value: data.bankAccounts, icon: Wallet, note: "حساب‌های ثبت‌شده", view: "users" },
    { label: "تراکنش‌ها", value: data.transactions, icon: ListChecks, note: "رکوردهای ثبت‌شده", view: "users" },
    { label: "دارایی‌ها", value: data.assets, icon: Coins, note: "ردیف‌های دارایی", view: "users" },
    { label: "وام‌های ثبت‌شده", value: data.loans, icon: Banknote, note: "طرح‌های کاربران", view: "users" },
    { label: "نمادهای بازار", value: data.markets, icon: ChartNoAxesCombined, note: "نمادهای کاتالوگ", view: "marketItem" },
  ] as const;
  return <div className="space-y-5">
    <div className="grid grid-cols-3 gap-4">
      {cards.map(({ label, value, icon: Icon, note, view }) => <button key={label} onClick={() => navigate(view)}
        className="card group flex items-start justify-between gap-4 p-5 text-start hover:border-muted">
        <div>
          <p className="mb-2 text-sm text-muted">{label}</p><p className="text-3xl font-bold tabular-nums">{numberFa(value)}</p>
          <p className="mt-2 text-xs text-muted">{note}</p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-ink"><Icon size={21} /></span>
      </button>)}
    </div>
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-base font-bold">مدیریت اطلاعات برنامه</h2><Archive size={19} className="text-muted" /></div>
      <div className="grid grid-cols-3 gap-3">
        {([{ label: "نمادها و دسته‌های بازار", id: "marketItem", icon: ChartNoAxesCombined }, { label: "بانک‌ها و راهنمای وام", id: "bank", icon: Landmark }, { label: "دسته‌بندی تراکنش‌ها", id: "expenseCategory", icon: Folder }] as const).map(item =>
          <button key={item.id} onClick={() => navigate(item.id)} className="flex min-h-16 items-center gap-3 rounded-xl border border-line bg-bg px-4 text-start text-sm font-semibold hover:border-muted">
            <item.icon size={20} className="text-muted" /><span className="flex-1">{item.label}</span><ArrowUpLeft className="text-muted" size={16} />
          </button>)}
      </div>
    </section>
    <section className="card overflow-hidden"><div className="flex items-center justify-between border-b border-line p-5">
      <h2 className="font-bold">آخرین فعالیت‌های مدیر</h2><button className={actionButton} onClick={() => navigate("audit")}>مشاهده همه</button>
    </div><AuditTable rows={data.audit} /></section>
  </div>;
}

export function AdminDashboard({ admin }: { admin: { name: string; email: string } }) {
  const [view, setView] = useState<View>("overview");
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const client = useQueryClient();
  const { theme, setTheme } = useApp();
  useEffect(() => {
    function authChanged(event: StorageEvent) {
      if (event.key === "molife-auth-change") {
        client.removeQueries({ queryKey: ["admin"] });
        window.location.assign("/login");
      }
    }
    function restored(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("storage", authChanged);
    window.addEventListener("pageshow", restored);
    return () => {
      window.removeEventListener("storage", authChanged);
      window.removeEventListener("pageshow", restored);
    };
  }, [client]);
  const label = nav.flatMap(group => [...group.items]).find(item => item.id === view)?.label ?? "داشبورد";
  function navigate(next: View) {
    setSelectedUser(null);
    setView(next);
  }
  async function logout() {
    setLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", cache: "no-store" });
      if (!response.ok) throw new Error();
      await endOfflineSession(false).catch(() => undefined);
      client.removeQueries({ queryKey: ["admin"] });
      window.location.assign("/login");
    } catch { setLoggingOut(false); setLogoutError("خروج انجام نشد. دوباره تلاش کنید."); }
  }
  return <main dir="rtl" className="bg-bg text-ink" style={{ minHeight: "100dvh", minWidth: 980 }}>
    {/* Keep the desktop columns independent of Tailwind's arbitrary grid utility (including stale dev CSS). */}
    <div style={{ display: "grid", gridTemplateColumns: "240px minmax(0, 1fr)", minHeight: "100dvh" }}>
      <aside className="border-e border-line bg-card" style={{ position: "sticky", top: 0, alignSelf: "start", height: "100dvh", minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div className="flex items-center gap-3 border-b border-line px-5 py-5" style={{ flexShrink: 0 }}><BrandLogo size={42} />
          <div><h1 className="text-base font-bold">Molife</h1><p className="text-xs text-muted">پنل مدیریت</p></div>
        </div>
        <nav className="space-y-5 px-3 py-5" style={{ flex: "1 1 0%", minHeight: 0, overflowY: "auto" }} aria-label="منوی مدیریت">
          {nav.map(group => <div key={group.title} className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-semibold text-muted">{group.title}</p>
            {group.items.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => navigate(id)} aria-current={view === id ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-semibold ${view === id ? "accent-btn" : "text-muted hover:bg-bg hover:text-ink"}`}>
              <Icon size={18} /><span>{label}</span>
            </button>)}
          </div>)}
        </nav>
        <div className="space-y-2 border-t border-line p-3" style={{ flexShrink: 0 }}>
          <Link className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-bg" href="/home"><ArrowUpLeft size={18} /> ورود به برنامه</Link>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-danger hover:bg-bg" onClick={logout} disabled={loggingOut}><LogOut size={18} /> {loggingOut ? "در حال خروج…" : "خروج از حساب"}</button>
          {logoutError && <p role="alert" className="px-3 text-xs text-danger">{logoutError}</p>}
        </div>
      </aside>
      <div style={{ minWidth: 0 }}>
        <header className="z-10 flex items-center justify-between gap-4 border-b border-line bg-bg/95 backdrop-blur-md" style={{ position: "sticky", top: 0, minHeight: 80, paddingInline: 28 }}>
          <div><p className="text-xs text-muted">پنل مدیریت / {label}</p><h2 className="mt-1 text-xl font-bold">{selectedUser ? "جزئیات کاربر" : label}</h2></div>
          <div className="flex items-center gap-3">
            <button className={iconButton} aria-label={theme === "dark" ? "پوسته روشن" : "پوسته تیره"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
            <div className="flex items-center gap-3 rounded-xl border border-line bg-card px-3 py-2">
              <span className="grid size-9 place-items-center rounded-lg bg-accent/15 text-ink"><ShieldCheck size={19} /></span>
              <div><p className="text-xs font-bold">{admin.name}</p><p className="text-[11px] text-muted" dir="ltr">{admin.email}</p></div>
            </div>
          </div>
        </header>
        <div style={{ maxWidth: 1500, marginInline: "auto", padding: "24px 28px" }}>
          {view === "overview" ? <Overview navigate={navigate} /> : view === "users" ? selectedUser
            ? <AdminUserView key={selectedUser} id={selectedUser} onBack={() => setSelectedUser(null)} />
            : <AdminUsersView onSelect={setSelectedUser} /> : view === "audit" ? <AuditView /> : <AdminCatalogView key={view} scope={view} />}
        </div>
      </div>
    </div>
  </main>;
}
