import { prisma } from "@/server/prisma";
import { getAllMarketCatalog } from "@/server/market-catalog";
import { bankCatalogEntries, getAllLoanCatalog } from "@/server/loan-catalog";
import { getCatalogPreferences } from "@/server/catalog-preferences";
import { COLLATERAL_KEYS, COLLATERAL_BRANDS } from "@/utils/collateral-loans";
import { bankLoanEdit, collateralLoanEdit, editedBankOffers, editedCollateralCategories, editedCollateralOffers, parseLoanEdit, type LoanEditScope } from "@/utils/loan-catalog-edits";
import { randomUUID } from "node:crypto";
import { globalCategoryEntries, normalizedCategoryName, parseCategoryMetadata } from "@/server/global-transaction-categories";
import { arrangeCatalog } from "@/utils/catalog-preferences";
import { CATALOG_SCOPES, type CatalogEntry, type CatalogScope, type CatalogState } from "@/model/admin";

export function isCatalogScope(value: unknown): value is CatalogScope {
  return CATALOG_SCOPES.some(scope => scope === value);
}

async function baseEntries(scope: CatalogScope): Promise<CatalogEntry[]> {
  switch (scope) {
    case "marketCategory": {
      return (await getAllMarketCatalog()).categories;
    }
    case "marketItem": {
      const catalog = await getAllMarketCatalog();
      const names = new Map(catalog.categories.map(category => [category.id, category.fa]));
      return catalog.items.map(item => ({
        id: item.id, fa: item.fa, en: item.en, logo: item.logo, group: item.category,
        detail: names.get(item.category) ?? item.category,
      }));
    }
    case "bank": return bankCatalogEntries((await getAllLoanCatalog()).banks);
    case "loanOffer": {
      const catalog = await getAllLoanCatalog();
      const names = new Map(catalog.banks.map(bank => [bank.id, bank.fa]));
      return editedBankOffers(catalog.offers, await getCatalogPreferences(scope)).map(offer => ({
        id: offer.id, fa: offer.titleFa, en: offer.titleEn, group: offer.bank,
        detail: names.get(offer.bank) ?? offer.bank,
        logo: catalog.banks.find(bank => bank.id === offer.bank)?.logo,
        loanEdit: bankLoanEdit(offer),
      }));
    }
    case "collateralCategory": {
      const categories = editedCollateralCategories(await getCatalogPreferences(scope));
      return COLLATERAL_KEYS.map(id => ({ id, ...categories[id], loanEdit: { type: "category", ...categories[id] } }));
    }
    case "collateralOffer": {
      const [prefs, categoryPrefs] = await Promise.all([getCatalogPreferences(scope), getCatalogPreferences("collateralCategory")]);
      const categories = editedCollateralCategories(categoryPrefs);
      return editedCollateralOffers(prefs).map(offer => ({
        id: offer.id, ...offer.name,
        detail: COLLATERAL_BRANDS[offer.brand].name.fa + " · " + offer.categories.map(id => categories[id].fa).join("، "),
        logo: COLLATERAL_BRANDS[offer.brand].logo,
        loanEdit: collateralLoanEdit(offer),
      }));
    }
    case "expenseCategory":
    case "incomeCategory": return globalCategoryEntries(scope === "expenseCategory" ? "expense" : "income", await getCatalogPreferences(scope));
  }
}

export async function listManagedCatalog(scope: CatalogScope) {
  const [items, preferences] = await Promise.all([baseEntries(scope), getCatalogPreferences(scope)]);
  const parentScope = scope === "marketItem" ? "marketCategory" : scope === "loanOffer" ? "bank" : null;
  const parentPrefs = parentScope ? await getCatalogPreferences(parentScope) : [];
  const hiddenParents = new Set(parentPrefs.filter(pref => pref.state === "hidden" || pref.state === "archived").map(pref => pref.itemId));
  return arrangeCatalog(items, item => item.id, preferences).map(({ item, state, sortOrder }) => ({
    ...item, state, sortOrder, parentHidden: item.group ? hiddenParents.has(item.group) : false,
  }));
}

type Change = { action: "state"; state: CatalogState } | { action: "move"; direction: "up" | "down" } | { action: "position"; position: number };

// Changes and their audit entry are atomic. The source catalog is never deleted or reseeded by admin writes.
export async function changeCatalog(actorId: string, scope: CatalogScope, itemId: string, change: Change) {
  const items = await baseEntries(scope);
  if (!items.some(item => item.id === itemId)) return false;
  await prisma.$transaction(async tx => {
    const preferences = await tx.catalogPreference.findMany({ where: { scope } });
    const ordered = arrangeCatalog(items, item => item.id, preferences);
    if (change.action === "state") {
      await tx.catalogPreference.upsert({
        where: { scope_itemId: { scope, itemId } },
        create: { scope, itemId, state: change.state },
        update: { state: change.state },
      });
    } else {
      const index = ordered.findIndex(row => row.item.id === itemId);
      const group = ordered[index].item.group;
      // Symbol/offer order is relative to their own market or bank.
      const groupRows = ordered.filter(row => row.item.group === group);
      const old = groupRows.findIndex(row => row.item.id === itemId);
      const dest = change.action === "position" ? Math.min(groupRows.length - 1, change.position - 1)
        : Math.max(0, Math.min(groupRows.length - 1, old + (change.direction === "up" ? -1 : 1)));
      if (dest === old) return;
      const newGroup = [...groupRows];
      newGroup.splice(dest, 0, newGroup.splice(old, 1)[0]);
      // Preserve the slots of other groups. Normalize only the changed positional ranks.
      let cursor = 0;
      const next = ordered.map(row => row.item.group === group ? newGroup[cursor++] : row);
      const tied = new Set(ordered.map(row => row.sortOrder)).size !== ordered.length;
      for (let i = 0; i < next.length; i++) {
        const row = next[i];
        const sortOrder = tied ? i : ordered[i].sortOrder;
        if (!tied && row.sortOrder === sortOrder) continue;
        await tx.catalogPreference.upsert({
          where: { scope_itemId: { scope, itemId: row.item.id } },
          create: { scope, itemId: row.item.id, sortOrder },
          update: { sortOrder },
        });
      }
    }
    await tx.adminAuditLog.create({ data: { actorId, action: change.action === "state" ? change.state : "reorder", target: `${scope}:${itemId}` } });
  }, { isolationLevel: "Serializable", timeout: 30_000 });
  return true;
}

// Global category names/icons are editable without changing existing transaction IDs.
export async function saveGlobalCategory(actorId: string, scope: "expenseCategory" | "incomeCategory", itemId: string, action: "createCategory" | "editCategory", input: unknown) {
  const metadata = parseCategoryMetadata(input);
  if (!metadata || (action === "createCategory" && !metadata.icon)) return false;
  return prisma.$transaction(async tx => {
    const preferences = await tx.catalogPreference.findMany({ where: { scope } });
    const entries = globalCategoryEntries(scope === "expenseCategory" ? "expense" : "income", preferences);
    if (action === "editCategory" && !entries.some(item => item.id === itemId)) return false;
    const labels = [metadata.fa, metadata.en].map(normalizedCategoryName);
    if (labels.some(label => !label) || entries.some(item => (action === "createCategory" || item.id !== itemId) &&
      [item.fa, item.en].map(normalizedCategoryName).some(label => labels.includes(label)))) return false;
    const id = action === "createCategory" ? "global-" + randomUUID() : itemId;
    const ordered = arrangeCatalog(entries, item => item.id, preferences);
    const sortOrder = Math.max(-1, ...ordered.map(row => row.sortOrder)) + 1;
    await tx.catalogPreference.upsert({
      where: { scope_itemId: { scope, itemId: id } },
      create: { scope, itemId: id, metadata, ...(action === "createCategory" ? { sortOrder } : {}) },
      update: { metadata },
    });
    await tx.adminAuditLog.create({ data: { actorId, action, target: scope + ":" + id } });
    return true;
  }, { isolationLevel: "Serializable", timeout: 30_000 });
}


export async function saveLoanDetails(actorId: string, scope: LoanEditScope, id: string, input: unknown) {
  const metadata = parseLoanEdit(scope, input);
  if (!metadata || !(await baseEntries(scope)).some(row => row.id === id)) return false;
  await prisma.$transaction(async tx => {
    await tx.catalogPreference.upsert({
      where: { scope_itemId: { scope, itemId: id } },
      create: { scope, itemId: id, metadata },
      update: { metadata },
    });
    await tx.adminAuditLog.create({ data: { actorId, action: "editLoan", target: scope + ":" + id } });
  }, { isolationLevel: "Serializable" });
  return true;
}
