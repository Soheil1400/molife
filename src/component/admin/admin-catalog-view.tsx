"use client";

import { useMemo, useState } from "react";
import { Archive, Eye, EyeOff, RotateCcw, GripVertical, Pencil, Plus } from "lucide-react";
import { TxIcon } from "@/component/tx-icon";
import { AdminLoanEditor } from "./admin-loan-editor";
import { AdminCategoryEditor } from "./admin-category-editor";
import { AppImage } from "@/component/app-image";
import type { CatalogScope, CatalogState, ManagedCatalogEntry } from "@/model/admin";
import { useAdminMutation, useAdminQuery } from "./admin-data";
import { actionButton, Busy, ConfirmDialog, control, Empty, ErrorBox, numberFa, Pagination, SearchField, StateBadge, tableHead } from "./admin-ui";

export function AdminCatalogView({ scope }: { scope: CatalogScope }) {
  const query = useAdminQuery<{ rows: ManagedCatalogEntry[] }>({ view: "catalog", scope });
  const mutation = useAdminMutation();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [group, setGroup] = useState("all");
  const [page, setPage] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [archive, setArchive] = useState<ManagedCatalogEntry | null>(null);
  const rows = query.data?.rows;
  const isCategory = scope === "expenseCategory" || scope === "incomeCategory";
  const [loanEditor, setLoanEditor] = useState<ManagedCatalogEntry | null>(null);
  const [editor, setEditor] = useState<{ row: ManagedCatalogEntry | null } | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropId, setDropId] = useState<string | null>(null);
  function canDrop(row: ManagedCatalogEntry) {
    return !mutation.isPending && dragId !== row.id &&
      Boolean(rows?.some(item => item.id === dragId && item.group === row.group));
  }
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
  const actualPage = showAll ? 0 : Math.min(page, Math.max(0, Math.ceil(visible.length / 25) - 1));
  const displayedRows = showAll ? visible : visible.slice(actualPage * 25, (actualPage + 1) * 25);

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
    {mutation.isError && !archive && !editor && !loanEditor && <ErrorBox message={mutation.error.message} />}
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
        {visible.length > 25 && <button type="button" className={actionButton} aria-pressed={showAll} disabled={mutation.isPending}
          onClick={() => { setShowAll(!showAll); setPage(0); }}>{showAll ? "نمایش صفحه‌بندی‌شده" : "نمایش همه برای مرتب‌سازی"}</button>}
        {isCategory && <button className="accent-btn inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold" onClick={() => { mutation.reset(); setEditor({ row: null }); }}><Plus size={16} /> افزودن دسته</button>}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead className={tableHead}><tr><th className="px-5 py-3 text-start">نام</th><th className="px-3 py-3 text-start">شناسه / گروه</th><th className="px-3 py-3 text-start">وضعیت</th><th className="px-5 py-3 text-left" style={{ textAlign: "left", width: "1%", whiteSpace: "nowrap" }}>عملیات</th></tr></thead>
          <tbody className="divide-y divide-line">
            {displayedRows.map(row => {
              const position = positions.get(row.id)!;
              return <tr key={row.id} className="hover:bg-bg/40" style={dropId === row.id ? { outline: "2px solid var(--accent)", outlineOffset: -2 } : undefined}
                onDragOver={event => { if (canDrop(row)) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; setDropId(row.id); } }}
                onDragLeave={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDropId(null); }}
                onDrop={event => { if (canDrop(row) && dragId) { event.preventDefault(); mutation.mutate({ action: "position", scope, id: dragId, position: position.index }); } setDragId(null); setDropId(null); }}>
                <td className="px-5 py-3"><div className="flex items-center gap-3">
                  <button type="button" draggable={!mutation.isPending} disabled={mutation.isPending} aria-label={`جابه‌جایی ${row.fa}`} title="برای تغییر ترتیب بکشید؛ با صفحه‌کلید Alt + بالا/پایین"
                    style={{ cursor: mutation.isPending ? "not-allowed" : "grab", display: "inline-flex", touchAction: "none" }} className="shrink-0 rounded-lg p-1 text-muted hover:text-ink"
                    onDragStart={event => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", row.id); setDragId(row.id); }}
                    onDragEnd={() => { setDragId(null); setDropId(null); }}
                    onKeyDown={event => {
                      if (!event.altKey || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
                      event.preventDefault();
                      const next = position.index + (event.key === "ArrowUp" ? -1 : 1);
                      if (!mutation.isPending && next >= 1 && next <= position.total)
                        mutation.mutate({ action: "position", scope, id: row.id, position: next });
                    }}><GripVertical size={20} aria-hidden="true" /></button>
                  {isCategory ? <TxIcon category={row.id} iconOverride={row.icon} colorOverride={row.color} colored size={36} /> : row.logo ? <AppImage src={row.logo} size={36} className="size-9 shrink-0 rounded-lg bg-bg object-contain p-1" /> : <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-bg text-sm font-bold text-muted">{row.fa.slice(0, 1)}</span>}
                  <div><p className="font-semibold">{row.fa}</p><p className="text-xs text-muted" dir="ltr">{row.en}</p></div>
                </div></td>
                <td className="px-3 py-3"><span dir="ltr" className="text-xs text-muted">{row.id}</span>{row.detail && <p className="mt-1 text-xs">{row.detail}</p>}</td>
                <td className="px-3 py-3"><StateBadge state={row.state} />{row.parentHidden && <p className="mt-1 whitespace-nowrap text-[10px] text-warning">گروه بالادستی مخفی است</p>}</td>
                <td className="px-5 py-3" style={{ textAlign: "left" }}>
                  <div className="flex items-center justify-end gap-2 whitespace-nowrap" style={{ justifyContent: "flex-end" }}>
                    {row.loanEdit && <button className={actionButton} disabled={mutation.isPending} onClick={() => { mutation.reset(); setLoanEditor(row); }}><Pencil size={15} /> جزئیات و ویرایش</button>}
                    {isCategory && <button className={actionButton} disabled={mutation.isPending} onClick={() => { mutation.reset(); setEditor({ row }); }}><Pencil size={15} /> ویرایش</button>}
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
      {!showAll && <Pagination page={actualPage} count={visible.length} onChange={setPage} />}
    </section>
    <p className="text-xs leading-6 text-muted">ترتیب در هر گروه اعمال می‌شود. مخفی و آرشیو کردن، انتخاب‌های جدید را پنهان می‌کند و اطلاعات مالی قبلی کاربران را حذف نمی‌کند. برای بازگرداندن، «نمایش» را بزنید.</p>
    <p className="text-xs text-muted">برای تغییر ترتیب، دستگیره کنار هر مورد را بکشید و روی مورد دیگری از همان گروه رها کنید.</p>
    {loanEditor?.loanEdit && <AdminLoanEditor key={loanEditor.id} initial={loanEditor.loanEdit} pending={mutation.isPending} error={mutation.isError ? mutation.error.message : undefined} onClose={() => setLoanEditor(null)} onSave={metadata => mutation.mutate({ action: "editLoan", scope, id: loanEditor.id, metadata }, { onSuccess: () => setLoanEditor(null) })} />}
    {editor && <AdminCategoryEditor key={editor.row?.id ?? "new"} row={editor.row} pending={mutation.isPending} error={mutation.isError ? mutation.error.message : undefined} onClose={() => setEditor(null)} onSave={metadata => mutation.mutate({ action: editor.row ? "editCategory" : "createCategory", scope, id: editor.row?.id ?? "new", metadata }, { onSuccess: () => setEditor(null) })} />}
    {archive && <ConfirmDialog title="آرشیو از فهرست" pending={mutation.isPending} error={mutation.error?.message} onClose={() => setArchive(null)} onConfirm={() => state(archive.id, "archived")}>
      «{archive.fa}» از فهرست عمومی و گزینه‌های مرتبط حذف می‌شود. اطلاعات ثبت‌شده و شناسهٔ آن باقی می‌ماند و هر زمان می‌توانید بازگردانید.
    </ConfirmDialog>}
  </div>;
}
