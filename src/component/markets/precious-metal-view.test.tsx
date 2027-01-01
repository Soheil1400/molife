import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MarketCategoryView } from "@/component/markets/market-category-view";
import { t } from "@/utils/i18n";
import type { MarketCatalogItem, MarketQuote } from "@/model/market";
import type { PreciousMetal } from "@/utils/market-pages";

const { catalog, requested, visibility } = vi.hoisted(() => {
  const item = (id: string, category: MarketCatalogItem["category"], fa: string, unit: MarketCatalogItem["unit"] = "toman"): MarketCatalogItem =>
    ({ id, category, fa, en: id, unit, logo: "/brands/gold.svg", descriptionFa: "", descriptionEn: "" });
  return {
    catalog: { categories: [], items: [
      item("wallgold", "onlineGold", "وال‌گلد"), item("gold18", "domestic", "طلای ۱۸ عیار"),
      item("gf_ayar", "goldFunds", "عیار"), item("os_wallgold", "onlineSilver", "نقره وال‌گلد"),
      item("sf_noghrabi", "iranSilver", "نقرابی"), item("gold", "commodities", "طلای جهانی", "usd"),
      item("silver", "commodities", "نقره جهانی", "usd"), item("silver999", "commodities", "گرم نقره ۹۹۹"),
      item("fx_usd", "currency", "دلار"),
    ], inactiveItems: [] as MarketCatalogItem[] },
    requested: vi.fn(),
    visibility: { limit: Infinity, pageVisible: true },
  };
});
vi.mock("@/component/providers", () => ({ useApp: () => ({ locale: "fa", dict: t("fa") }) }));
vi.mock("@/utils/use-visible-market-ids", () => ({ useVisibleMarketIds: (ids: string[]) => ids.slice(0, visibility.limit) }));
vi.mock("@/utils/use-page-visible", () => ({ usePageVisible: () => visibility.pageVisible }));
vi.mock("@/utils/use-pull-to-refresh", () => ({ usePullToRefresh: () => undefined }));
vi.mock("@/component/markets/market-detail-drawer", () => ({ MarketDetailDrawer: () => null }));
vi.mock("@/component/markets/quote-row", () => ({
  MarketQuoteCard: ({ label }: { label: string }) => <button type="button">{label}</button>,
}));
vi.mock("@/utils/queries", () => ({
  marketCatalogQuery: () => ({ queryKey: ["catalog"], queryFn: async () => catalog }),
  marketRankingQuery: () => ({ queryKey: ["ranking"], enabled: false, queryFn: async () => undefined }),
  marketReturnsQuery: () => ({ queryKey: ["returns"], queryFn: async () => null }),
  cachedClientQuotes: () => [],
  queryKeys: { markets: (ids: string[]) => ["quotes", ids] },
  fetchMarkets: vi.fn(),
  marketsQuery: (ids: string[]) => ({
    queryKey: ["quotes", ids], queryFn: async () => {
      requested(ids);
      const quotes: MarketQuote[] = ids.map(id => ({
        id, price: id === "fx_usd" ? 100000 : id === "silver" ? 31.1034768 : id === "gold" ? 3110.34768 : id === "silver999" ? 109890 : 8_000_000,
        unit: catalog.items.find(item => item.id === id)?.unit ?? "toman",
        stale: false, logo: "", high: null, low: null, changePercent: null, updatedAt: "",
      }));
      return { quotes, updatedAt: "" };
    },
  }),
}));

function setup(metal?: PreciousMetal) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MarketCategoryView market="gold" metal={metal} /></QueryClientProvider>);
}
afterEach(() => { cleanup(); requested.mockClear(); visibility.limit = Infinity; visibility.pageVisible = true; });

describe("precious metal market navigation", () => {
  it("shows a search and two links without loading quotes, then searches across both metals", async () => {
    setup();
    expect(screen.getByRole("searchbox", { name: "جست‌وجوی نماد" })).toBeInTheDocument();
    const group = screen.getByRole("navigation", { name: "انتخاب بازار" });
    expect(within(group).getByRole("link", { name: "طلا" })).toHaveAttribute("href", "/markets/gold/gold");
    expect(within(group).getByRole("link", { name: "نقره" })).toHaveAttribute("href", "/markets/gold/silver");
    expect(group).toHaveClass("grid-cols-1");
    const gold = within(group).getByRole("link", { name: "طلا" });
    const silver = within(group).getByRole("link", { name: "نقره" });
    for (const [card, titles] of [
      [gold, ["طلای آنلاین", "طلا و سکه", "صندوق طلا"]],
      [silver, ["نقره", "نقره آنلاین", "صندوق‌های نقره"]],
    ] as const) {
      const categories = card.querySelector('[id$="-categories"]')!;
      expect(categories).toHaveClass("flex-wrap");
      expect(Array.from(categories.children).map(child => child.textContent)).toEqual(titles);
      for (const badge of categories.children) expect(badge).toHaveClass("rounded-full");
    }
    await waitFor(() => {
      expect(gold).toHaveTextContent("۳ نماد");
      expect(silver).toHaveTextContent("۳ نماد");
    });
    expect(screen.queryByRole("region", { name: "طلای آنلاین" })).not.toBeInTheDocument();
    expect(requested).not.toHaveBeenCalled();
    await userEvent.type(screen.getByRole("searchbox"), "وال گلد");
    expect(await screen.findByRole("button", { name: "وال‌گلد" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "نقره وال‌گلد" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "صندوق عیار" })).not.toBeInTheDocument();
  });
  it("shows only gold groups and gold bubble on the gold page", async () => {
    setup("gold");
    expect(await screen.findByRole("region", { name: "حباب طلای ۱۸ عیار" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "طلای آنلاین" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "طلا و سکه" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "صندوق طلا" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "نقره آنلاین" })).not.toBeInTheDocument();
    await waitFor(() => expect(requested).toHaveBeenCalledWith(expect.arrayContaining(["gold18", "gold", "fx_usd"])));
    expect(screen.queryByRole("navigation", { name: "انتخاب بازار" })).not.toBeInTheDocument();
  });
  it("does not request quotes while the market page is hidden", async () => {
    visibility.pageVisible = false;
    setup("gold");
    expect(await screen.findByRole("region", { name: "طلای آنلاین" })).toBeInTheDocument();
    expect(requested).not.toHaveBeenCalled();
  });
  it("requests only visible rows plus required reference quotes, even if a reference is archived", async () => {
    visibility.limit = 1;
    const position = catalog.items.findIndex(item => item.id === "fx_usd");
    const [reference] = catalog.items.splice(position, 1);
    catalog.inactiveItems.push(reference);
    try {
      setup("gold");
      await waitFor(() => expect(requested).toHaveBeenCalledWith(expect.arrayContaining(["gold18", "gold", "fx_usd"])));
      expect(requested.mock.calls.every(([ids]) => !ids.includes("gf_ayar"))).toBe(true);
    } finally {
      catalog.inactiveItems.pop();
      catalog.items.splice(position, 0, reference);
    }
  });
  it("shows silver-only groups and silver bubble with the correct reference requests", async () => {
    setup("silver");
    expect(await screen.findByRole("region", { name: "حباب نقره ۹۹۹" })).toBeInTheDocument();
    const domestic = screen.getByRole("region", { name: "نقره" });
    expect(within(domestic).getByRole("button", { name: "گرم نقره ۹۹۹" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "نقره آنلاین" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "صندوق‌های نقره" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "طلای آنلاین" })).not.toBeInTheDocument();
    await waitFor(() => expect(requested).toHaveBeenCalledWith(expect.arrayContaining(["silver999", "silver", "fx_usd", "sf_noghrabi"])));
    expect(screen.getByRole("link", { name: t("fa").back })).toHaveAttribute("href", "/markets/gold");
  });
});
