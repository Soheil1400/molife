import { describe, expect, it } from "vitest";
import { arrangeCatalog, visibleCatalog } from "./catalog-preferences";
import type { CatalogPreference } from "@/model/admin";

describe("catalog display policy", () => {
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
  const prefs: CatalogPreference[] = [
    { itemId: "a", state: "archived", sortOrder: 2 },
    { itemId: "b", state: "hidden", sortOrder: 1 },
    { itemId: "c", state: "visible", sortOrder: 0 },
  ];
  it("preserves the original default order without preferences", () => {
    expect(visibleCatalog(items, item => item.id, [])).toEqual(items);
  });
  it("sorts and filters display while retaining archived data for reactivation", () => {
    expect(visibleCatalog(items, item => item.id, prefs).map(item => item.id)).toEqual(["c", "d"]);
    expect(arrangeCatalog(items, item => item.id, prefs).map(row => [row.item.id, row.state]))
      .toEqual([["c", "visible"], ["b", "hidden"], ["a", "archived"], ["d", "visible"]]);
    expect(visibleCatalog(items, item => item.id, prefs.map(pref => ({ ...pref, state: "visible" }))).map(item => item.id)).toEqual(["c", "b", "a", "d"]);
  });
});
