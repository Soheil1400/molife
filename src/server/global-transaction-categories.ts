import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/utils/constants";
import { categoryColor } from "@/utils/category-colors";
import { t } from "@/utils/i18n";
import type { Dictionary } from "@/model/i18n";
import type { CatalogPreference } from "@/model/admin";
import { GLOBAL_TRANSACTION_CATEGORY_ICONS, type TransactionType } from "@/model/transaction-category";

export type CategoryMetadata = { fa: string; en: string; icon: string; color: string };

export function parseCategoryMetadata(value: unknown): CategoryMetadata | null {
  if (!value || typeof value !== "object") return null;
  const { fa, en, icon, color } = value as Record<string, unknown>;
  if (typeof fa !== "string" || typeof en !== "string" || typeof icon !== "string" || typeof color !== "string") return null;
  const cleanFa = fa.trim(), cleanEn = en.trim();
  if (!cleanFa || !cleanEn || cleanFa.length > 40 || cleanEn.length > 40 ||
      (icon !== "" && !GLOBAL_TRANSACTION_CATEGORY_ICONS.some(([id]) => id === icon)) || !/^#[0-9a-f]{6}$/i.test(color)) return null;
  return { fa: cleanFa, en: cleanEn, icon, color };
}

export function normalizedCategoryName(name: string) {
  return name.normalize("NFKC").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[\s\u200c]+/g, "").toLowerCase();
}

export function globalCategoryEntries(type: TransactionType, preferences: readonly CatalogPreference[]) {
  const defaults: readonly string[] = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const metadata = new Map(preferences.map(pref => [pref.itemId, parseCategoryMetadata(pref.metadata)]));
  return [
    ...defaults.map(id => ({ id, ...(metadata.get(id) ?? { fa: t("fa")[id as keyof Dictionary] ?? id, en: t("en")[id as keyof Dictionary] ?? id, icon: "", color: categoryColor(id) }), overridden: Boolean(metadata.get(id)) })),
    ...preferences.flatMap(pref => {
      const item = metadata.get(pref.itemId);
      return pref.itemId.startsWith("global-") && item && !defaults.includes(pref.itemId)
        ? [{ id: pref.itemId, ...item, overridden: true }] : [];
    }),
  ];
}
