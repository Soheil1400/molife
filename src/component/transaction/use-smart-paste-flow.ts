import { useMemo, useState } from "react";
import { useBuiltInCategories, useTxCategories } from "@/component/transaction/tx-category-provider";
import { parseSmsBatch, type TodayJalali } from "@/utils/sms-parser";
import { transactionCategoryLabel } from "@/utils/transaction-category";
import { useLoanCatalog } from "@/utils/use-loan-catalog";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Dictionary } from "@/model/i18n";
import { findMatchingAccountId, type SmartPasteDraft, type SmartPasteSaveItem, type SmartPasteSlide } from "./smart-paste-draft";

export function useSmartPasteFlow({
  today, accounts, dict, saving, onSaveBatch,
}: {
  today: TodayJalali;
  accounts: BankAccountRecord[];
  dict: Dictionary;
  saving: boolean;
  onSaveBatch: (items: SmartPasteSaveItem[]) => Promise<void> | void;
}) {
  const customCategories = useTxCategories();
  const builtInCategories = useBuiltInCategories();
  const catalog = useLoanCatalog();
  const [slide, setSlide] = useState<SmartPasteSlide>({ view: "paste" });
  const [platform, setPlatform] = useState<"android" | "ios">("android");
  const [rawText, setRawText] = useState("");
  const [overrides, setOverrides] = useState<
    Record<string, Partial<SmartPasteDraft>>
  >({});
  const [clipboardError, setClipboardError] = useState("");

  function categoryIdsFor(txType: "expense" | "income"): string[] {
    const builtIn = builtInCategories[txType];
    const customIds = [...customCategories.values()]
      .filter((item) => !item.isGlobal && item.type === txType)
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
      const allowed = builtInCategories[item.type];
      const defaultCategory = allowed[0] ?? "";
      return {
        ...item,
        category: item.category && allowed.includes(item.category) ? item.category : defaultCategory,
        accountId: matchedAccountId,
        ...overrides[item.id],
      };
    });
  }, [rawText, today, accounts, overrides, builtInCategories]);

  const selectedItems = parsedItems.filter((item) => item.selected);
  const missingFieldsCount = selectedItems.filter(
    (item) => !item.title.trim() || !item.category,
  ).length;
  const canSave = selectedItems.length > 0 && missingFieldsCount === 0 && !saving;

  function updateItem(
    id: string,
    patch: Partial<SmartPasteDraft>,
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
        category: item.category ?? (builtInCategories[item.type][0] ?? ""),
      })),
    );
    clearDraft();
  }

  function clearDraft() {
    setRawText("");
    setOverrides({});
    setSlide({ view: "paste" });
  }

  return {
    catalog, slide, setSlide, platform, setPlatform, rawText, setRawText, clipboardError,
    builtInCategories, categoryIdsFor, categoryLabelFor, parsedItems, selectedItems,
    missingFieldsCount, canSave, updateItem, handleClipboardPaste, handleSave, clearDraft,
  };
}
