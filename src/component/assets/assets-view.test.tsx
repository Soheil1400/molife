import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AssetsView } from "./assets-view";
import { useAssetPortfolio } from "./use-asset-portfolio";
import { queryKeys } from "@/utils/queries";
import { readAssetGroupOrder, persistAssetGroupOrder } from "@/utils/assets";
import type { ReactNode } from "react";
import { t } from "@/utils/i18n";
import type { AssetRecord } from "@/model/query";

const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }));
vi.mock("@/utils/client", () => ({ api: apiMock }));
vi.mock("@/component/providers", () => ({ useApp: () => ({ dict: t("fa"), locale: "fa", hideBalances: false }) }));
vi.mock("@/component/profile-button", () => ({ ProfileButton: () => null }));
vi.mock("@/component/animated-number", () => ({ AnimatedNumber: ({ value, format }: { value: number; format: (n: number) => string }) => <>{format(value)}</> }));
const dict = t("fa");
const existing: AssetRecord = { id: "lot-1", name: "قدیمی", type: "archived_symbol", quantity: 2, buyPrice: 1000, buyCurrency: "toman", manualValue: null, liveValue: 3000, costValue: 2000, pnl: 1000 };
const inactive = { id: "archived_symbol", category: "domestic", fa: "نماد آرشیوی", en: "Archived symbol", unit: "toman", logo: "", descriptionFa: "", descriptionEn: "" };
let client: QueryClient;
beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} unobserve() {} });
  apiMock.mockImplementation(async (url: string, init?: RequestInit) => {
    if (url === "/api/assets" || url.startsWith("/api/assets?")) return init?.method === "POST" ? {} : { assets: [existing] };
    if (url === "/api/markets/catalog") return { items: [], categories: [], inactiveItems: [inactive], inactiveCategories: [] };
    if (url === "/api/profile") return { profile: null };
    throw new Error("Unexpected API: " + url);
  });
});
afterEach(() => { cleanup(); client.clear(); localStorage.removeItem("mm_asset_group_order"); vi.resetAllMocks(); vi.unstubAllGlobals(); });
function mount() { return render(<QueryClientProvider client={client}><AssetsView /></QueryClientProvider>); }

describe("AssetsView", () => {
  it("restores the saved group order and persists a valid reorder without changing valuation", async () => {
    const cash: AssetRecord = { ...existing, id: "lot-2", type: "cash", name: "نقد", quantity: 2000, liveValue: 2000 };
    client.setQueryData(queryKeys.assets, { assets: [existing, cash] });
    persistAssetGroupOrder(["cash", existing.type]);
    const wrapper = ({ children }: { children: ReactNode }) =>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const { result } = renderHook(() => useAssetPortfolio(), { wrapper });
    await waitFor(() => expect(result.current.groups.map(group => group.type)).toEqual(["cash", existing.type]));
    expect(result.current.total).toBe(5000);
    act(() => result.current.moveGroup("cash", 20));
    expect(readAssetGroupOrder()).toEqual(["cash", existing.type]);
    act(() => result.current.moveGroup("cash", 1));
    expect(result.current.groups.map(group => group.type)).toEqual([existing.type, "cash"]);
    expect(readAssetGroupOrder()).toEqual([existing.type, "cash"]);
    expect(result.current.total).toBe(5000);
  });

  it("keeps an archived symbol visible in the holdings and opens its purchase lots", async () => {
    mount();
    fireEvent.click(await screen.findByRole("button", { name: new RegExp("نماد آرشیوی") }));
    expect(await screen.findByText("نماد آرشیوی", { selector: "h2" })).toBeInTheDocument();
  });
  it("adds cash with an optional account name and preserves its mutation payload", async () => {
    mount();
    await screen.findByRole("button", { name: new RegExp("نماد آرشیوی") });
    fireEvent.click(screen.getByRole("button", { name: dict.addAsset }));
    fireEvent.click(await screen.findByRole("button", { name: new RegExp(dict.cashCategory) }));
    fireEvent.change(screen.getByLabelText(`${dict.amount} (${dict.toman})`), { target: { value: "120000" } });
    fireEvent.change(screen.getByLabelText("حساب (اختیاری)"), { target: { value: "کیف پول" } });
    fireEvent.click(screen.getByRole("button", { name: dict.save }));
    await waitFor(() => expect(apiMock).toHaveBeenCalledWith("/api/assets", {
      method: "POST",
      body: JSON.stringify({ name: "کیف پول", type: "cash", quantity: 120000, buyPrice: null, manualValue: null }),
    }));
  });
});
