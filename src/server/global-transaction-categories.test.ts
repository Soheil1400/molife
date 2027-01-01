import { describe, expect, it } from "vitest";
import { globalCategoryEntries, parseCategoryMetadata } from "./global-transaction-categories";
import { visibleCatalog } from "@/utils/catalog-preferences";
const metadata = { fa: "حیوان خانگی", en: "Pets", icon: "heart", color: "#34d399" };
describe("global category metadata", () => {
  it("preserves old IDs and excludes archived entries only from the selection list", () => {
    const prefs = [
      { itemId: "daily", state: "visible", sortOrder: 0, metadata: { ...metadata, fa: "روزمره", en: "Daily" } },
      { itemId: "global-pets", state: "archived", sortOrder: 30, metadata },
    ];
    const list = globalCategoryEntries("expense", prefs);
    expect(list.find(row => row.id === "daily")).toMatchObject({ fa: "روزمره", overridden: true });
    expect(list.find(row => row.id === "global-pets")).toMatchObject(metadata);
    expect(visibleCatalog(list, item => item.id, prefs).some(item => item.id === "global-pets")).toBe(false);
  });
  it("rejects invalid names, icons and colors", () => {
    expect(parseCategoryMetadata({ ...metadata, color: "url(foo)" })).toBeNull();
    expect(parseCategoryMetadata({ ...metadata, icon: "bad" })).toBeNull();
    expect(parseCategoryMetadata({ ...metadata, en: "" })).toBeNull();
    expect(parseCategoryMetadata(metadata)).toEqual(metadata);
    expect(parseCategoryMetadata({ ...metadata, icon: "pet" })).toEqual({ ...metadata, icon: "pet" });
  });
});
