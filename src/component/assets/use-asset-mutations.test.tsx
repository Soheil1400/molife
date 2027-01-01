import { act, cleanup, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import type { AssetRecord } from "@/model/query";
import { queryKeys } from "@/utils/queries";
import { useAssetMutations } from "./use-asset-mutations";

const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }));
vi.mock("@/utils/client", () => ({ api: apiMock }));
let client: QueryClient;
beforeEach(() => {
  client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  apiMock.mockResolvedValue({});
});
afterEach(() => { cleanup(); client.clear(); vi.resetAllMocks(); });
const lot: AssetRecord = {
  id: "lot-1", name: "نقد", type: "cash", quantity: 1000, manualValue: null, buyPrice: null,
  liveValue: 1000, costValue: null, pnl: null, buyCurrency: null,
};

function setup() {
  const callbacks = { onSaved: vi.fn(), onSaveError: vi.fn(), onDeleted: vi.fn(), onDeleteError: vi.fn() };
  const wrapper = ({ children }: { children: ReactNode }) =>
    <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const hook = renderHook(() => useAssetMutations(callbacks), { wrapper });
  return { ...hook, ...callbacks };
}

describe("asset mutation boundaries", () => {
  it("patches the same lot and invalidates only the existing asset query", async () => {
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const { result, onSaved } = setup();
    const payload = { id: lot.id, name: "کیف پول", type: "cash", quantity: 2000, buyPrice: null, manualValue: null };
    await act(async () => { await result.current.saveAsset.mutateAsync(payload); });
    expect(apiMock).toHaveBeenCalledWith("/api/assets/lot-1", { method: "PATCH", body: JSON.stringify(payload) });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.assets });
    expect(onSaved).toHaveBeenCalledWith("updated");
  });
  it("uses the single-lot endpoint rather than deleting the entire asset group", async () => {
    const { result, onDeleted } = setup();
    const target = { kind: "lot", id: lot.id } as const;
    await act(async () => { await result.current.deleteAsset.mutateAsync(target); });
    expect(apiMock).toHaveBeenCalledExactlyOnceWith("/api/assets/lot-1", { method: "DELETE" });
    expect(onDeleted).toHaveBeenCalledWith(target);
  });
  it("encodes the group type and returns the group-deletion result", async () => {
    const { result, onDeleted } = setup();
    const target = { kind: "asset", type: "legacy/asset" } as const;
    await act(async () => { await result.current.deleteAsset.mutateAsync(target); });
    expect(apiMock).toHaveBeenCalledExactlyOnceWith("/api/assets?type=legacy%2Fasset", { method: "DELETE" });
    expect(onDeleted).toHaveBeenCalledWith(target);
  });
});
