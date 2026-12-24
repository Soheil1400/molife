import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MarketAddDrawer } from "./market-add-drawer";
import { t } from "@/utils/i18n";
import type { MarketCatalogItem } from "@/model/market";
vi.mock("@/component/providers", () => ({ useApp: () => ({ dict: t("en"), locale: "en" }) }));
vi.mock("@/component/markets/market-detail-drawer", () => ({ MarketDetailBody: () => null }));
vi.mock("@/utils/queries", () => ({
  marketsQuery: () => ({ queryKey: ["markets"], queryFn: async () => ({ quotes: [] }) }),
  marketReturnsQuery: () => ({ queryKey: ["returns"], queryFn: async () => null }),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const item: MarketCatalogItem = { id: "btc", category: "crypto", unit: "usd", fa: "بیت کوین", en: "Bitcoin", logo: "/brands/btc.svg", descriptionFa: "", descriptionEn: "" };
function Harness() {
  const [watchlist, setWatchlist] = useState<string[]>([]);
  return <MarketAddDrawer visible locale="en" dict={t("en")} watchlist={watchlist} openCategory="crypto" catalogItems={[item]} categories={[{ id: "crypto", fa: "کریپتو", en: "Crypto" }]} onClose={() => {}} onToggleCategory={() => {}} onAdd={id => setWatchlist(ids => ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id])} />;
}
describe("watchlist save button", () => {
  it("toggles the same bookmark on and off", async () => {
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><Harness /></QueryClientProvider>);
    const save = screen.getByRole("button", { name: "Save to watchlist" });
    expect(save).toHaveAttribute("aria-pressed", "false");
    await user.click(save);
    const remove = screen.getByRole("button", { name: "Remove from watchlist" });
    expect(remove).toHaveAttribute("aria-pressed", "true");
    expect(remove).toHaveClass("text-income");
    await user.click(remove);
    expect(screen.getByRole("button", { name: "Save to watchlist" })).toHaveAttribute("aria-pressed", "false");
  });
});
