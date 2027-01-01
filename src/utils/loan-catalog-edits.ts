import type { CatalogPreference } from "@/model/admin";
import type { LoanOfferRecord } from "@/model/loan";
import { COLLATERAL_CATEGORIES, COLLATERAL_KEYS, COLLATERAL_OFFERS, type CollateralCategory, type CollateralOffer } from "@/utils/collateral-loans";

export type LoanEditScope = "loanOffer" | "collateralCategory" | "collateralOffer";
export type Words = { fa: string; en: string };
export const collateralFields = ["amount", "rate", "term", "ltv", "fees", "collateral"] as const;
export type LoanEdit =
  | { type: "bank"; titleFa: string; titleEn: string; kind: LoanOfferRecord["kind"]; rate: number; noteFa: string; noteEn: string }
  | { type: "category"; fa: string; en: string }
  | ({ type: "collateral"; name: Words; kind: CollateralOffer["kind"]; categories: CollateralCategory[]; notes: Words; evidence: CollateralOffer["evidence"]; source: string } & Record<(typeof collateralFields)[number], Words>);

export function isLoanEditScope(scope: unknown): scope is LoanEditScope {
  return scope === "loanOffer" || scope === "collateralCategory" || scope === "collateralOffer";
}
const text = (value: unknown, max: number) => typeof value === "string" && value.length <= max ? value.trim() : null;
function words(value: unknown, max = 500, required = false): Words | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const fa = text(item.fa, max), en = text(item.en, max);
  return fa !== null && en !== null && (!required || Boolean(fa && en)) ? { fa, en } : null;
}
export function parseLoanEdit(scope: LoanEditScope, input: unknown): LoanEdit | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Record<string, unknown>;
  if (scope === "collateralCategory") {
    const pair = words(row, 100, true);
    return pair ? { type: "category", ...pair } : null;
  }
  if (scope === "loanOffer") {
    const titleFa = text(row.titleFa, 140), titleEn = text(row.titleEn, 140);
    const noteFa = text(row.noteFa, 3000), noteEn = text(row.noteEn, 3000);
    const kind = row.kind, rate = row.rate;
    if (!titleFa || !titleEn || noteFa === null || noteEn === null || (kind !== "qard" && kind !== "murabaha" && kind !== "choice") ||
      typeof rate !== "number" || !Number.isFinite(rate) || rate < 0 || rate > 1000) return null;
    return { type: "bank", titleFa, titleEn, noteFa, noteEn, kind, rate };
  }
  const name = words(row.name, 140, true), notes = words(row.notes, 3000);
  const kind = row.kind, evidence = row.evidence;
  const source = text(row.source, 1000);
  if (!name || !notes || !Array.isArray(row.categories) || !row.categories.length ||
    !row.categories.every(id => COLLATERAL_KEYS.includes(id as CollateralCategory)) ||
    (kind !== "cash" && kind !== "crypto" && kind !== "mixed") ||
    (evidence !== "provider" && evidence !== "report" && evidence !== "document") || source === null) return null;
  if (source) {
    try { if (new URL(source).protocol !== "https:") return null; } catch { return null; }
  }
  const details = {} as Record<(typeof collateralFields)[number], Words>;
  for (const field of collateralFields) {
    const pair = words(row[field]);
    if (!pair) return null;
    details[field] = pair;
  }
  return { type: "collateral", name, kind, categories: [...new Set(row.categories)] as CollateralCategory[], notes, evidence, source, ...details };
}
const getEdit = (scope: LoanEditScope, id: string, preferences: readonly CatalogPreference[]) =>
  parseLoanEdit(scope, preferences.find(pref => pref.itemId === id)?.metadata);
export function bankLoanEdit(offer: LoanOfferRecord): Extract<LoanEdit, { type: "bank" }> {
  const { titleFa, titleEn, kind, rate, noteFa, noteEn } = offer;
  return { type: "bank", titleFa, titleEn, kind, rate, noteFa, noteEn };
}
export function editedBankOffers(offers: LoanOfferRecord[], preferences: readonly CatalogPreference[]) {
  return offers.map(offer => {
    const edit = getEdit("loanOffer", offer.id, preferences);
    if (edit?.type !== "bank") return offer;
    const { type: _type, ...fields } = edit;
    return { ...offer, ...fields };
  });
}
export function editedCollateralCategories(preferences: readonly CatalogPreference[]) {
  return Object.fromEntries(COLLATERAL_KEYS.map(id => {
    const edit = getEdit("collateralCategory", id, preferences);
    return [id, edit?.type === "category" ? { fa: edit.fa, en: edit.en } : COLLATERAL_CATEGORIES[id]];
  })) as Record<CollateralCategory, Words>;
}
export function collateralLoanEdit(offer: CollateralOffer): Extract<LoanEdit, { type: "collateral" }> {
  const { name, kind, categories, notes, evidence, source } = offer;
  const fields = Object.fromEntries(collateralFields.map(field => [field, offer[field] ?? { fa: "", en: "" }])) as Record<(typeof collateralFields)[number], Words>;
  return { type: "collateral", name, kind, categories, notes, evidence, source: source ?? "", ...fields };
}
export function editedCollateralOffers(preferences: readonly CatalogPreference[]): CollateralOffer[] {
  return COLLATERAL_OFFERS.map(offer => {
    const edit = getEdit("collateralOffer", offer.id, preferences);
    if (edit?.type !== "collateral") return offer;
    const result: CollateralOffer = { ...offer, name: edit.name, kind: edit.kind, categories: edit.categories, notes: edit.notes, evidence: edit.evidence, source: edit.source || undefined };
    for (const field of collateralFields) result[field] = edit[field].fa || edit[field].en ? edit[field] : undefined;
    return result;
  });
}
