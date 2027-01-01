"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, LoaderCircle } from "lucide-react";
import { useApp } from "@/component/providers";
import { transactionCategoriesKey } from "@/component/transaction/tx-category-provider";
import { CUSTOM_TX_ICONS } from "@/component/tx-icon";
import {
  TRANSACTION_CATEGORY_COLORS,
  TRANSACTION_CATEGORY_ICONS,
  type CustomTransactionCategory,
  type TransactionType,
} from "@/model/transaction-category";
import { api } from "@/utils/client";

export function NewTxCategoryStep({
  type, onCreated,
}: { type: TransactionType; onCreated: (id: string) => void }) {
  const { locale, dict } = useApp();
  const client = useQueryClient();
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>();
  const [icon, setIcon] = useState<string>();
  const labelIndex = locale === "fa" ? 1 : 2;
  const create = useMutation({
    mutationFn: () => api<{ category: CustomTransactionCategory }>("/api/transaction-categories", {
      method: "POST",
      body: JSON.stringify({ type, name, color, icon }),
    }),
    onSuccess: ({ category }) => {
      client.setQueryData<{ categories: CustomTransactionCategory[] }>(transactionCategoriesKey, (previous) => ({
        ...previous,
        categories: [...(previous?.categories ?? []).filter((item) => item.id !== category.id), category],
      }));
      void client.invalidateQueries({ queryKey: transactionCategoriesKey });
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (create.isPending || !name.trim() || !color || !icon) return;
    create.mutate(undefined, { onSuccess: ({ category }) => onCreated(category.id) });
  }

  return (
    <form className="space-y-4 pb-2" onSubmit={submit}>
      <fieldset disabled={create.isPending} className="space-y-4">
        <label className="block">
          <span className="muted mb-2 block text-sm">{dict.categoryName}</span>
          <input required maxLength={40} value={name} onChange={(event) => setName(event.target.value)}
            className="w-full rounded-2xl border border-line bg-bg px-4 py-3" />
        </label>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">{dict.categoryColor}</legend>
          <div className="grid grid-cols-5 justify-items-center gap-2">
            {TRANSACTION_CATEGORY_COLORS.map((item) => (
              <button key={item[0]} type="button" aria-pressed={color === item[0]} aria-label={item[labelIndex]}
                title={item[labelIndex]} onClick={() => setColor(item[0])}
                className="grid size-10 place-items-center rounded-full border border-line text-black"
                style={{ backgroundColor: item[0] }}>
                {color === item[0] ? <Check aria-hidden="true" size={19} strokeWidth={3} /> : null}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">{dict.categoryIcon}</legend>
          <div className="grid grid-cols-5 gap-2">
            {TRANSACTION_CATEGORY_ICONS.map((item) => {
              const Icon = CUSTOM_TX_ICONS[item[0]];
              const selected = icon === item[0];
              return (
                <button key={item[0]} type="button" aria-pressed={selected} aria-label={item[labelIndex]} title={item[labelIndex]}
                  onClick={() => setIcon(item[0])}
                  className={`grid h-11 place-items-center rounded-xl border ${selected ? "accent-btn border-transparent" : "border-line bg-bg"}`}>
                  <Icon aria-hidden="true" size={20} />
                </button>
              );
            })}
          </div>
        </fieldset>
      </fieldset>
      {create.isError ? <p role="alert" className="text-sm text-danger">
        {create.error.message === "duplicateCategory" ? dict.duplicateCategory : dict.error}
      </p> : null}
      <button type="submit" disabled={create.isPending || !name.trim() || !color || !icon} aria-busy={create.isPending}
        className="accent-btn flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold disabled:opacity-50">
        {create.isPending ? <LoaderCircle aria-hidden="true" size={16} className="motion-safe:animate-spin" /> : null}
        {dict.save}
      </button>
    </form>
  );
}
