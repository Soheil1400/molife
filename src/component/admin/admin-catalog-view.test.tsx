import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminCatalogView } from "./admin-catalog-view";
const mutate = vi.hoisted(() => vi.fn());
vi.mock("./admin-data", () => ({
  useAdminQuery: () => ({ data: { rows: [
    { id: "btc", fa: "بیت‌کوین", en: "Bitcoin", state: "visible", group: "crypto", sortOrder: 0 },
    { id: "eth", fa: "اتریوم", en: "Ethereum", state: "hidden", group: "crypto", sortOrder: 1 },
  ] } }),
  useAdminMutation: () => ({ mutate, reset: vi.fn(), isPending: false }),
}));
afterEach(() => { cleanup(); mutate.mockClear(); });
describe("admin catalog controls", () => {
  it("filters the catalog and sends an explicit hide or restore action", async () => {
    render(<AdminCatalogView scope="marketItem" />);
    const user = userEvent.setup();
    const btc = screen.getByText("بیت‌کوین").closest("tr")!;
    await user.click(within(btc).getByRole("button", { name: "مخفی" }));
    expect(mutate).toHaveBeenCalledWith({ action: "state", scope: "marketItem", id: "btc", state: "hidden" }, expect.anything());
    await user.type(screen.getByRole("searchbox"), "Ethereum");
    expect(screen.queryByText("بیت‌کوین")).not.toBeInTheDocument();
    const eth = screen.getByText("اتریوم").closest("tr")!;
    await user.click(within(eth).getByRole("button", { name: "نمایش" }));
    expect(mutate).toHaveBeenCalledWith({ action: "state", scope: "marketItem", id: "eth", state: "visible" }, expect.anything());
    await user.click(within(eth).getByRole("button", { name: "انتقال به بالا" }));
    expect(mutate).toHaveBeenCalledWith({ action: "move", scope: "marketItem", id: "eth", direction: "up" });
  });
});
