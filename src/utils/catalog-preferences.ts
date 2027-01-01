import type { CatalogPreference, CatalogState } from "@/model/admin";

export function catalogState(value: string | undefined): CatalogState {
  return value === "hidden" || value === "archived" ? value : "visible";
}

// The base index is the stable default. Explicit ranks remain intact across reseeds.
export function arrangeCatalog<T>(items: readonly T[], id: (item: T) => string, preferences: readonly CatalogPreference[]) {
  const byId = new Map(preferences.map(preference => [preference.itemId, preference]));
  return items.map((item, index) => {
    const preference = byId.get(id(item));
    return { item, state: catalogState(preference?.state), sortOrder: preference?.sortOrder ?? index, index };
  }).sort((a, b) => a.sortOrder - b.sortOrder || a.index - b.index);
}

export function visibleCatalog<T>(items: readonly T[], id: (item: T) => string, preferences: readonly CatalogPreference[]): T[] {
  return arrangeCatalog(items, id, preferences).filter(row => row.state === "visible").map(row => row.item);
}
