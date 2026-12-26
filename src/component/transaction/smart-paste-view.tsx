"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ClipboardPaste,
  Coffee,
  GraduationCap,
  HelpCircle,
  Landmark,
  Loader2,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Tag,
  Trash2,
  Wallet,
} from "lucide-react";
import { BackButton } from "@/component/back-button";
import { BankIcon } from "@/component/bank-icon";
import { Field } from "@/component/field";
import { NewTxCategoryStep } from "@/component/transaction/new-tx-category-step";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { TxCategoryStep } from "@/component/transaction/tx-category-step";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/utils/constants";
import { formatPlainNumber, formatToman } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import { parseSmsBatch, type ParsedSmsTransaction, type TodayJalali } from "@/utils/sms-parser";
import { transactionCategoryLabel } from "@/utils/transaction-category";
import { useLoanCatalog } from "@/utils/use-loan-catalog";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export type SmartPasteSaveItem = ParsedSmsTransaction & {
  accountId: string | null;
  category: string;
  title: string;
};

type SmartPasteSlide =
  | { view: "paste" }
  | { view: "guide" }
  | { view: "category"; itemId: string }
  | { view: "newCategory"; itemId: string }
  | { view: "account"; itemId: string };

function CategoryBadgeIcon({
  categoryId,
  txType,
}: {
  categoryId: string;
  txType: "expense" | "income";
}) {
  if (categoryId === "daily") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
        <ShoppingBasket size={15} />
      </span>
    );
  }
  if (categoryId === "bills") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
        <Landmark size={15} />
      </span>
    );
  }
  if (categoryId === "cafe") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
        <Coffee size={15} />
      </span>
    );
  }
  if (categoryId === "installment") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
        <Wallet size={15} />
      </span>
    );
  }
  if (categoryId === "university") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
        <GraduationCap size={15} />
      </span>
    );
  }
  return (
    <span
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
        txType === "income" ? "bg-income/15 text-income" : "bg-sky-500/15 text-sky-400"
      }`}
    >
      <Tag size={15} />
    </span>
  );
}

function findMatchingAccountId(
  item: ParsedSmsTransaction,
  accounts: BankAccountRecord[],
): string | null {
  if (accounts.length === 0) return null;

  if (item.cardLastFour) {
    const byDigits = accounts.find(
      (acc) => acc.lastFourDigits && acc.lastFourDigits === item.cardLastFour,
    );
    if (byDigits) return byDigits.id;
  }

  if (item.bank) {
    const target = item.bank.toLowerCase();
    const bySlug = accounts.find((acc) => {
      const slug = acc.bankSlug.toLowerCase();
      return (
        slug === target ||
        (target === "blubank" && slug === "blu") ||
        (target === "blu" && slug === "blubank")
      );
    });
    if (bySlug) return bySlug.id;
  }

  return accounts.find((acc) => acc.isDefault)?.id ?? accounts[0]?.id ?? null;
}

function formatAccountBalance(balance: string, locale: Locale): string {
  const num = Number(String(balance).replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(num)) return balance;
  return formatPlainNumber(Math.round(num), locale);
}

export function SmartPasteView({
  today,
  accounts = [],
  dict,
  locale = "fa",
  saving = false,
  onBack,
  onSaveBatch,
}: {
  today: TodayJalali;
  accounts?: BankAccountRecord[];
  dict: Dictionary;
  locale?: Locale;
  saving?: boolean;
  onBack: () => void;
  onSaveBatch: (items: SmartPasteSaveItem[]) => Promise<void> | void;
}) {
  const customCategories = useTxCategories();
  const catalog = useLoanCatalog();
  const [slide, setSlide] = useState<SmartPasteSlide>({ view: "paste" });
  const [platform, setPlatform] = useState<"android" | "ios">("android");
  const [rawText, setRawText] = useState("");
  const [overrides, setOverrides] = useState<
    Record<string, Partial<ParsedSmsTransaction & { accountId: string | null }>>
  >({});
  const [clipboardError, setClipboardError] = useState("");

  function categoryIdsFor(txType: "expense" | "income"): string[] {
    const builtIn = txType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const customIds = [...customCategories.values()]
      .filter((item) => item.type === txType)
      .map((item) => item.id);
    return [...builtIn, ...customIds];
  }

  function categoryLabelFor(id: string): string {
    const custom = customCategories.get(id);
    if (custom) return custom.name;
    return transactionCategoryLabel(id, dict);
  }

  const parsedItems = useMemo(() => {
    const base = parseSmsBatch(rawText, today);
    return base.map((item) => {
      const matchedAccountId = findMatchingAccountId(item, accounts);
      const defaultCategory = item.type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0];
      return {
        ...item,
        category: item.category ?? defaultCategory,
        accountId: matchedAccountId,
        ...overrides[item.id],
      };
    });
  }, [rawText, today, accounts, overrides]);

  const selectedItems = parsedItems.filter((item) => item.selected);
  const missingFieldsCount = selectedItems.filter(
    (item) => !item.title.trim() || !item.category,
  ).length;
  const canSave = selectedItems.length > 0 && missingFieldsCount === 0 && !saving;

  function updateItem(
    id: string,
    patch: Partial<ParsedSmsTransaction & { accountId: string | null }>,
  ) {
    setOverrides((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  }

  async function handleClipboardPaste() {
    setClipboardError("");
    try {
      const text = await navigator.clipboard.readText();
      if (text?.trim()) {
        setRawText((prev) => (prev.trim() ? `${prev.trim()}\n\n${text.trim()}` : text.trim()));
      }
    } catch {
      setClipboardError("دسترسی به کلیپ‌بورد ممکن نشد؛ متن را دستی در کادر جای‌گذاری کنید.");
    }
  }

  async function handleSave() {
    if (!canSave) return;
    await onSaveBatch(
      selectedItems.map((item) => ({
        ...item,
        title: item.title.trim(),
        category: item.category ?? (item.type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]),
      })),
    );
    setRawText("");
    setOverrides({});
    setSlide({ view: "paste" });
  }

  if (slide.view === "guide") {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <BackButton onClick={() => setSlide({ view: "paste" })} />
          <div>
            <h2 className="text-lg font-bold">راهنمای ثبت هوشمند</h2>
            <p className="muted text-xs">نحوه ارسال یک یا چند پیامک بانکی</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#C6F54D]/35 bg-[#C6F54D]/10 p-3.5 text-xs leading-6">
          <p className="font-bold text-ink">نکته مهم: ثبت دسته‌جمعی</p>
          <p className="muted mt-1">
            می‌توانید چند پیامک بانکی (مثلاً تمام خرج‌های روز) را با هم کپی و در کادر ثبت هوشمند جای‌گذاری کنید؛ سیستم نوع (خرج/درآمد)، مبلغ، تاریخ و بانک هر پیامک را جداگانه تشخیص می‌دهد و رمز پویا یا پیامک‌های تبلیغاتی را نادیده می‌گیرد. پس از وارد کردن نام تراکنش و دسته‌بندی، ذخیره می‌شوند.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-bg p-1">
          <button
            type="button"
            onClick={() => setPlatform("android")}
            className={`flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition ${
              platform === "android" ? "accent-btn" : "muted"
            }`}
          >
            <Smartphone size={15} />
            اندروید
          </button>
          <button
            type="button"
            onClick={() => setPlatform("ios")}
            className={`flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition ${
              platform === "ios" ? "accent-btn" : "muted"
            }`}
          >
            <Smartphone size={15} />
            iOS (آیفون)
          </button>
        </div>

        {platform === "android" ? (
          <ol className="space-y-2.5 text-xs leading-6">
            <li className="rounded-2xl bg-bg p-3">
              <span className="font-bold">۱. انتخاب پیامک‌ها:</span> در برنامه Messages گوشی، روی پیامک بانک انگشت نگه دارید و یک یا چند پیامک را انتخاب کرده و Copy بزنید.
            </li>
            <li className="rounded-2xl bg-bg p-3">
              <span className="font-bold">۲. جای‌گذاری در اپ:</span> به ثبت هوشمند برگردید و دکمه «جای‌گذاری از کلیپ‌بورد» را بزنید.
            </li>
            <li className="rounded-2xl bg-bg p-3">
              <span className="font-bold">۳. نام‌گذاری و دسته‌بندی:</span> برای هر مورد نام تراکنش و دسته‌بندی را وارد کنید و «ثبت» را بزنید.
            </li>
          </ol>
        ) : (
          <ol className="space-y-2.5 text-xs leading-6">
            <li className="rounded-2xl bg-bg p-3">
              <span className="font-bold">۱. کپی پیامک:</span> در اپ Messages آیفون روی متن پیامک بانکی نگه دارید و Copy را بزنید (می‌توانید چند پیامک را یکی‌یکی اضافه کنید).
            </li>
            <li className="rounded-2xl bg-bg p-3">
              <span className="font-bold">۲. اتوماسیون سریع (اختیاری):</span> می‌توانید در اپ Shortcuts یک Automation برای دریافت SMS از سرشماره بانک بسازید تا متن آن را در Clipboard ذخیره کند.
            </li>
            <li className="rounded-2xl bg-bg p-3">
              <span className="font-bold">۳. جای‌گذاری و ذخیره:</span> دکمه «جای‌گذاری از کلیپ‌بورد» را بزنید، نام و دسته‌بندی هر مورد را تعیین کرده و ذخیره کنید.
            </li>
          </ol>
        )}
      </div>
    );
  }

  if (slide.view === "category") {
    const activeItem = parsedItems.find((item) => item.id === slide.itemId);
    if (!activeItem) {
      setSlide({ view: "paste" });
      return null;
    }
    const categories = categoryIdsFor(activeItem.type);
    const activeCategory =
      activeItem.category ??
      (activeItem.type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <BackButton onClick={() => setSlide({ view: "paste" })} />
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
            onPick={(id) => {
              updateItem(activeItem.id, { category: id });
              setSlide({ view: "paste" });
            }}
            onNew={() => setSlide({ view: "newCategory", itemId: activeItem.id })}
          />
        </div>
      </div>
    );
  }

  if (slide.view === "newCategory") {
    const activeItem = parsedItems.find((item) => item.id === slide.itemId);
    if (!activeItem) {
      setSlide({ view: "paste" });
      return null;
    }
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <BackButton onClick={() => setSlide({ view: "category", itemId: activeItem.id })} />
          <div>
            <h2 className="text-lg font-bold">{dict.newCategory}</h2>
            <p className="muted text-xs">{dict.pickTxCategory}</p>
          </div>
        </div>

        <NewTxCategoryStep
          type={activeItem.type}
          onCreated={(id) => {
            updateItem(activeItem.id, { category: id });
            setSlide({ view: "paste" });
          }}
        />
      </div>
    );
  }

  if (slide.view === "account") {
    const activeItem = parsedItems.find((item) => item.id === slide.itemId);
    if (!activeItem) {
      setSlide({ view: "paste" });
      return null;
    }
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <BackButton onClick={() => setSlide({ view: "paste" })} />
          <div>
            <h2 className="text-lg font-bold">حساب‌های بانکی</h2>
            <p className="muted text-xs">حساب بانکی این تراکنش را انتخاب کن</p>
          </div>
        </div>

        <div className="max-h-[55dvh] space-y-2.5 overflow-y-auto pl-0.5">
          {accounts.map((acc) => {
            const active = activeItem.accountId === acc.id;
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  updateItem(activeItem.id, { accountId: acc.id });
                  setSlide({ view: "paste" });
                }}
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
                  {catalog.bankLabel(acc.bankSlug, locale)}{" "}
                  {formatAccountBalance(acc.balance, locale)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BackButton onClick={onBack} />
          <div>
            <h2 className="flex items-center gap-1.5 text-lg font-bold">
              <Sparkles size={18} className="text-[#C6F54D]" />
              ثبت هوشمند پیامک
            </h2>
            <p className="muted text-xs">یک یا چند پیامک بانکی را اینجا بفرستید</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSlide({ view: "guide" })}
          aria-label="راهنمای ثبت هوشمند"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-ink"
        >
          <HelpCircle size={18} />
        </button>
      </div>

      <div className="space-y-2">
        <label className="block space-y-1.5">
          <span className="muted text-xs font-medium">متن پیامک‌ها</span>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={4}
            dir="auto"
            placeholder="متن یک یا چند پیامک بانکی (مثلاً بلو، رسالت، ملی، ملت و...) را اینجا جای‌گذاری کنید..."
            className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-3 text-sm leading-6 text-ink outline-none placeholder:text-xs placeholder:opacity-60 focus:border-accent"
          />
        </label>
        {clipboardError ? (
          <p className="text-xs text-danger">{clipboardError}</p>
        ) : null}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleClipboardPaste}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-line bg-bg text-xs font-semibold"
          >
            <ClipboardPaste size={16} />
            جای‌گذاری از کلیپ‌بورد
          </button>
          {rawText ? (
            <button
              type="button"
              onClick={() => {
                setRawText("");
                setOverrides({});
                setSlide({ view: "paste" });
              }}
              aria-label="پاک کردن متن"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-bg text-danger"
            >
              <Trash2 size={16} />
            </button>
          ) : null}
        </div>
      </div>

      {parsedItems.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">
              تراکنش‌های شناسایی‌شده ({formatPlainNumber(parsedItems.length, locale)})
            </span>
            <span className="muted">
              انتخاب‌شده: {formatPlainNumber(selectedItems.length, locale)}
            </span>
          </div>

          <div className="max-h-[44dvh] space-y-3 overflow-y-auto pl-0.5">
            {parsedItems.map((item) => {
              const selectedCategoryId =
                item.category ??
                (item.type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
              const selectedCategoryLabel = categoryLabelFor(selectedCategoryId);
              const selectedAccount = accounts.find((a) => a.id === item.accountId) ?? null;
              const isComplete = Boolean(item.title.trim() && selectedCategoryId);
              const bankName = item.bank ? catalog.bankLabel(item.bank, locale) : null;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-3.5 transition ${
                    item.selected
                      ? isComplete
                        ? "border-accent/60 bg-bg"
                        : "border-line bg-bg"
                      : "border-line bg-bg/50 opacity-60"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { selected: !item.selected })}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        item.selected
                          ? "border-accent bg-accent text-accent-ink"
                          : "border-line bg-card"
                      }`}
                    >
                      {item.selected ? <Check size={13} strokeWidth={3} /> : null}
                    </button>

                    <div className="min-w-0 flex-1 space-y-3">
                      {/* Header: Type + Bank + Date + Amount */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          {item.bank ? <BankIcon bank={item.bank} size={32} /> : null}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                  item.type === "income"
                                    ? "bg-income/15 text-income"
                                    : "bg-danger/15 text-danger"
                                }`}
                              >
                                {item.type === "income" ? dict.income : dict.expense}
                              </span>
                              {bankName ? (
                                <span className="truncate text-xs font-semibold text-ink">
                                  {bankName}
                                </span>
                              ) : null}
                            </div>
                            <p className="muted mt-0.5 text-[11px]">
                              {formatPlainNumber(item.jalaliDay, locale)}{" "}
                              {monthLabel(item.jalaliMonth, locale)}{" "}
                              {formatPlainNumber(item.jalaliYear, locale)}
                              {item.time ? ` • ${item.time}` : ""}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 text-sm font-bold ${
                            item.type === "income" ? "text-income" : "text-ink"
                          }`}
                        >
                          {item.type === "income" ? "+" : "-"}
                          {formatToman(item.amount, locale)}
                        </span>
                      </div>

                      {/* Name & Category side-by-side in one row */}
                      <div className="grid grid-cols-2 items-end gap-2.5">
                        <Field
                          label={dict.txName}
                          value={item.title}
                          onChange={(value) => updateItem(item.id, { title: value })}
                        />

                        <div className="space-y-1">
                          <span className="muted flex items-center gap-1.5 text-xs font-medium">
                            <Tag size={14} className="opacity-75" />
                            {dict.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSlide({ view: "category", itemId: item.id })}
                            className="flex h-[46px] w-full items-center gap-2 rounded-xl border border-line bg-card px-2.5 text-start transition focus:border-accent"
                          >
                            <CategoryBadgeIcon
                              categoryId={selectedCategoryId}
                              txType={item.type}
                            />
                            <span className="truncate text-xs font-bold text-ink">
                              {selectedCategoryLabel}
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* Bank Account - full-width single row opening dedicated slide */}
                      {accounts.length > 0 ? (
                        <div className="space-y-1">
                          <span className="muted flex items-center gap-1.5 text-xs font-medium">
                            <Landmark size={14} className="opacity-75" />
                            حساب‌های بانکی
                          </span>
                          <button
                            type="button"
                            onClick={() => setSlide({ view: "account", itemId: item.id })}
                            className="flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2.5 text-start transition focus:border-accent"
                          >
                            {selectedAccount ? (
                              <>
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <BankIcon bank={selectedAccount.bankSlug} size={30} />
                                  <span className="truncate text-sm font-bold text-ink">
                                    {selectedAccount.name}
                                  </span>
                                </div>
                                <span className="shrink-0 rounded-full bg-bg px-2.5 py-1 text-[11px] font-semibold text-ink">
                                  {catalog.bankLabel(selectedAccount.bankSlug, locale)}{" "}
                                  {formatAccountBalance(selectedAccount.balance, locale)}
                                </span>
                              </>
                            ) : (
                              <span className="muted text-sm">بدون حساب</span>
                            )}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {missingFieldsCount > 0 ? (
            <p className="muted text-center text-xs">
              برای {formatPlainNumber(missingFieldsCount, locale)} مورد انتخاب‌شده، نام تراکنش را وارد کنید.
            </p>
          ) : null}

          <button
            type="button"
            disabled={!canSave}
            onClick={handleSave}
            className="accent-btn flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-bold disabled:opacity-50"
          >
            {saving ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />}
            {selectedItems.length === 1
              ? "ثبت تراکنش"
              : `ثبت همه (${formatPlainNumber(selectedItems.length, locale)} تراکنش)`}
          </button>
        </div>
      ) : rawText.trim() ? (
        <p className="muted rounded-2xl bg-bg p-4 text-center text-xs">
          هنوز الگوی مبلغ یا تراکنشی در این متن پیدا نشد.
        </p>
      ) : null}
    </div>
  );
}
