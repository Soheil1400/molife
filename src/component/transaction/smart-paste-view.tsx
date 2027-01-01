"use client";

import { useEffect } from "react";
import { ClipboardPaste, HelpCircle, Loader2, Sparkles, Trash2 } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { formatPlainNumber } from "@/utils/format";
import type { TodayJalali } from "@/utils/sms-parser";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import { SmartPasteGuide } from "./smart-paste-guide";
import { SmartPasteItemCard } from "./smart-paste-item-card";
import { SmartPasteAccountPicker, SmartPasteCategoryPicker, SmartPasteNewCategory } from "./smart-paste-pickers";
import { useSmartPasteFlow } from "./use-smart-paste-flow";
import type { SmartPasteSaveItem } from "./smart-paste-draft";
export type { SmartPasteSaveItem } from "./smart-paste-draft";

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
  const {
    catalog, slide, setSlide, platform, setPlatform, rawText, setRawText, clipboardError,
    builtInCategories, categoryIdsFor, categoryLabelFor, parsedItems, selectedItems,
    missingFieldsCount, canSave, updateItem, handleClipboardPaste, handleSave, clearDraft,
  } = useSmartPasteFlow({ today, accounts, dict, saving, onSaveBatch });

  const backToPaste = () => setSlide({ view: "paste" });
  const activeItem =
    slide.view !== "paste" && slide.view !== "guide"
      ? parsedItems.find((item) => item.id === slide.itemId) ?? null
      : null;

  useEffect(() => {
    if (slide.view !== "paste" && slide.view !== "guide" && !activeItem) {
      setSlide({ view: "paste" });
    }
  }, [slide, activeItem, setSlide]);

  if (slide.view === "guide") {
    return <SmartPasteGuide platform={platform} setPlatform={setPlatform} onBack={backToPaste} />;
  }

  if (slide.view !== "paste" && activeItem) {
    const pickCategory = (id: string) => {
      updateItem(activeItem.id, { category: id });
      backToPaste();
    };
    if (slide.view === "category") {
      return <SmartPasteCategoryPicker categories={categoryIdsFor(activeItem.type)}
        activeCategory={activeItem.category ?? (builtInCategories[activeItem.type][0] ?? "")}
        dict={dict} onBack={backToPaste} onPick={pickCategory}
        onNew={() => setSlide({ view: "newCategory", itemId: activeItem.id })} />;
    }
    if (slide.view === "newCategory") {
      return <SmartPasteNewCategory type={activeItem.type} dict={dict}
        onBack={() => setSlide({ view: "category", itemId: activeItem.id })} onCreated={pickCategory} />;
    }
    return <SmartPasteAccountPicker accounts={accounts} accountId={activeItem.accountId}
      locale={locale} bankLabel={catalog.bankLabel} onBack={backToPaste}
      onPick={(id) => { updateItem(activeItem.id, { accountId: id }); backToPaste(); }} />;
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
              onClick={clearDraft}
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
                (builtInCategories[item.type][0] ?? "");
              const selectedCategoryLabel = categoryLabelFor(selectedCategoryId);
              const selectedAccount = accounts.find((a) => a.id === item.accountId) ?? null;
              return (
                <SmartPasteItemCard
                  key={item.id}
                  item={item}
                  selectedCategoryId={selectedCategoryId}
                  selectedCategoryLabel={selectedCategoryLabel}
                  selectedAccount={selectedAccount}
                  accountsAvailable={accounts.length > 0}
                  bankLabel={catalog.bankLabel}
                  locale={locale}
                  dict={dict}
                  onUpdate={(patch) => updateItem(item.id, patch)}
                  onPickCategory={() => setSlide({ view: "category", itemId: item.id })}
                  onPickAccount={() => setSlide({ view: "account", itemId: item.id })}
                />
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
