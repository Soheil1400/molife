"use client";

import { useMemo, useState } from "react";
import { Archive, Eye, EyeOff, RotateCcw } from "lucide-react";
import { AppImage } from "@/component/app-image";
import type { CatalogScope, CatalogState, ManagedCatalogEntry } from "@/model/admin";
import { useAdminMutation, useAdminQuery } from "./admin-data";
import { actionButton, Busy, ConfirmDialog, control, Empty, ErrorBox, numberFa, Pagination, SearchField, SortButtons, StateBadge, tableHead } from "./admin-ui";

export function AdminCatalogView({ scope }: { scope: CatalogScope }) {
  const query = useAdminQuery<{ rows: ManagedCatalogEntry[] }>({ view: "catalog", scope });
  const mutation = useAdminMutation();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [group, setGroup] = useState("all");
  const [page, setPage] = useState(0);
  const [archive, setArchive] = useState<ManagedCatalogEntry | null>(null);
  const rows = query.data?.rows;
  const { groups, positions, visible } = useMemo(() => {
    const all = rows ?? [];
    const totals = new Map<string, number>();
    const groups = new Map<string, string>();
    const positions = new Map<string, { index: number; group: string }>();
    for (const row of all) {
      const group = row.group ?? "";
      const index = (totals.get(group) ?? 0) + 1;
      totals.set(group, index);
      positions.set(row.id, { index, group });
      if (row.group) groups.set(row.group, row.detail ?? row.group);
    }
    const needle = search.trim().toLowerCase();
    const visible = all.filter(row =>
      (filter === "all" || row.state === filter) &&
      (group === "all" || row.group === group) &&
      (!needle || [row.id, row.fa, row.en, row.detail].some(value => value?.toLowerCase().includes(needle))));
    return {
      groups, visible,
      positions: new Map([...positions].map(([id, value]) => [id, { index: value.index, total: totals.get(value.group) ?? 1 }])),
    };
  }, [rows, search, group, filter]);

  function state(id: string, value: CatalogState) {
    mutation.mutate({ action: "state", scope, id, state: value }, { onSuccess: () => setArchive(null) });
  }
  const actualPage = Math.min(page, Math.max(0, Math.ceil(visible.length / 25) - 1));

  if (query.isError) return <ErrorBox message={query.error.message} retry={() => void query.refetch()} />;
  if (query.isPending) return <Busy />;
  return <div className="space-y-4">
    <section className="grid grid-cols-3 gap-3">
      {(["visible", "hidden", "archived"] as const).map(value =>
        <button key={value} aria-pressed={filter === value} onClick={() => { setFilter(filter === value ? "all" : value); setPage(0); }}
          className={`card flex items-center justify-between gap-3 p-4 text-start ${filter === value ? "ring-1 ring-accent" : ""}`}>
          <StateBadge state={value} /><span className="text-xl font-bold tabular-nums">{numberFa(rows?.filter(row => row.state === value).length ?? 0)}</span>
        </button>)}
    </section>
    {mutation.isError && !archive && <ErrorBox message={mutation.error.message} />}
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
        <SearchField value={search} onChange={value => { setSearch(value); setPage(0); }} placeholder="جست‌وجوی نام یا شناسه" />
        {groups.size > 0 && <select className={control} aria-label="دسته" value={group} onChange={event => { setGroup(event.target.value); setPage(0); }}>
          <option value="all">همه گروه‌ها</option>{[...groups].map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>}
        <select className={control} aria-label="وضعیت" value={filter} onChange={event => { setFilter(event.target.value); setPage(0); }}>
          <option value="all">همه وضعیت‌ها</option><option value="visible">نمایش</option><option value="hidden">مخفی</option><option value="archived">آرشیو</option>
        </select>
        <span className="text-xs text-muted">{numberFa(visible.length)} مورد</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead className={tableHead}><tr><th className="px-5 py-3 text-start">نام</th><th className="px-3 py-3 text-start">شناسه / گروه</th><th className="px-3 py-3 text-start">وضعیت</th><th className="px-3 py-3 text-start">ترتیب</th><th className="px-5 py-3 text-start">عملیات</th></tr></thead>
          <tbody className="divide-y divide-line">
            {visible.slice(actualPage * 25, (actualPage + 1) * 25).map(row => {
              const position = positions.get(row.id)!;
              return <tr key={row.id} className="hover:bg-bg/40">
                <td className="px-5 py-3"><div className="flex items-center gap-3">
                  {row.logo ? <AppImage src={row.logo} size={36} className="size-9 shrink-0 rounded-lg bg-bg object-contain p-1" /> : <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-bg text-sm font-bold text-muted">{row.fa.slice(0, 1)}</span>}
                  <div><p className="font-semibold">{row.fa}</p><p className="text-xs text-muted" dir="ltr">{row.en}</p></div>
                </div></td>
                <td className="px-3 py-3"><span dir="ltr" className="text-xs text-muted">{row.id}</span>{row.detail && <p className="mt-1 text-xs">{row.detail}</p>}</td>
                <td className="px-3 py-3"><StateBadge state={row.state} />{row.parentHidden && <p className="mt-1 whitespace-nowrap text-[10px] text-warning">گروه بالادستی مخفی است</p>}</td>
                <td className="px-3 py-3"><div className="flex items-center gap-2">
                  <input key={`${row.id}:${position.index}:${mutation.isError}`} aria-label={`ترتیب ${row.fa}`} type="number" dir="ltr" min={1} max={position.total}
                    defaultValue={position.index} disabled={mutation.isPending} className={`${control} w-16 text-center tabular-nums`}
                    onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }}
                    onBlur={event => {
                      const next = Number(event.currentTarget.value);
                      if (Number.isInteger(next) && next >= 1 && next <= position.total && next !== position.index)
                        mutation.mutate({ action: "position", scope, id: row.id, position: next });
                      else event.currentTarget.value = String(position.index);
                    }} />
                  <SortButtons canUp={position.index > 1} canDown={position.index < position.total} pending={mutation.isPending} move={direction => mutation.mutate({ action: "move", scope, id: row.id, direction })} />
                </div></td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    {row.state === "visible" ? <button className={actionButton} disabled={mutation.isPending} onClick={() => state(row.id, "hidden")}><EyeOff size={15} /> مخفی</button>
                      : <button className={actionButton} disabled={mutation.isPending} onClick={() => state(row.id, "visible")}>{row.state === "archived" ? <RotateCcw size={15} /> : <Eye size={15} />} نمایش</button>}
                    {row.state !== "archived" && <button className={`${actionButton} text-danger`} disabled={mutation.isPending} onClick={() => { mutation.reset(); setArchive(row); }}><Archive size={15} /> حذف از فهرست</button>}
                  </div>
                </td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>
      {!visible.length && <Empty />}
      <Pagination page={actualPage} count={visible.length} onChange={setPage} />
    </section>
    <p className="text-xs leading-6 text-muted">ترتیب در هر گروه اعمال می‌شود. مخفی و آرشیو کردن، انتخاب‌های جدید را پنهان می‌کند و اطلاعات مالی قبلی کاربران را حذف نمی‌کند. برای بازگرداندن، «نمایش» را بزنید.</p>
    {archive && <ConfirmDialog title="آرشیو از فهرست" pending={mutation.isPending} error={mutation.error?.message} onClose={() => setArchive(null)} onConfirm={() => state(archive.id, "archived")}>
      «{archive.fa}» از فهرست عمومی و گزینه‌های مرتبط حذف می‌شود. اطلاعات ثبت‌شده و شناسهٔ آن باقی می‌ماند و هر زمان می‌توانید بازگردانید.
    </ConfirmDialog>}
  </div>;
}
