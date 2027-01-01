import { BackButton } from "@/component/back-button";
import { BankIcon } from "@/component/bank-icon";
import { NewTxCategoryStep } from "@/component/transaction/new-tx-category-step";
import { TxCategoryStep } from "@/component/transaction/tx-category-step";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import { formatAccountBalance } from "./smart-paste-draft";

export function SmartPasteCategoryPicker({ categories, activeCategory, dict, onBack, onPick, onNew }: {
  categories: string[];
  activeCategory: string;
  dict: Dictionary;
  onBack: () => void;
  onPick: (id: string) => void;
  onNew: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} />
        <div>
          <h2 className="text-lg font-bold">{dict.addTransaction}</h2>
          <p className="muted text-xs">{dict.pickTxCategory}</p>
        </div>
      </div>

      <div className="max-h-[58dvh] overflow-y-auto pl-0.5">
        <TxCategoryStep
          categories={categories}
          category={activeCategory}
          dict={dict}
          onPick={onPick}
          onNew={onNew}
        />
      </div>
    </div>
  );
}

export function SmartPasteNewCategory({ type, dict, onBack, onCreated }: {
  type: "expense" | "income";
  dict: Dictionary;
  onBack: () => void;
  onCreated: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} />
        <div>
          <h2 className="text-lg font-bold">{dict.newCategory}</h2>
          <p className="muted text-xs">{dict.pickTxCategory}</p>
        </div>
      </div>

      <NewTxCategoryStep
        type={type}
        onCreated={onCreated}
      />
    </div>
  );
}

export function SmartPasteAccountPicker({ accounts, accountId, locale, bankLabel, onBack, onPick }: {
  accounts: BankAccountRecord[];
  accountId: string | null;
  locale: Locale;
  bankLabel: (id: string, locale: Locale) => string;
  onBack: () => void;
  onPick: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} />
        <div>
          <h2 className="text-lg font-bold">حساب‌های بانکی</h2>
          <p className="muted text-xs">حساب بانکی این تراکنش را انتخاب کن</p>
        </div>
      </div>

      <div className="max-h-[55dvh] space-y-2.5 overflow-y-auto pl-0.5">
        {accounts.map((acc) => {
          const active = accountId === acc.id;
          return (
            <button
              key={acc.id}
              type="button"
              onClick={() => onPick(acc.id)}
              className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-start transition ${
                active
                  ? "border-accent bg-accent/15"
                  : "border-line bg-bg"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <BankIcon bank={acc.bankSlug} size={32} />
                <span className="truncate text-sm font-bold text-ink">
                  {acc.name}
                </span>
              </div>
              <span className="shrink-0 rounded-full bg-card px-2.5 py-1 text-[11px] font-semibold text-ink">
                {bankLabel(acc.bankSlug, locale)}{" "}
                {formatAccountBalance(acc.balance, locale)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
