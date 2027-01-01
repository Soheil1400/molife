import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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
  it.each(["marketItem", "marketCategory", "bank", "loanOffer", "collateralCategory", "collateralOffer", "expenseCategory", "incomeCategory"] as const)("supports drag ordering in %s", scope => {
    render(<AdminCatalogView scope={scope} />);
    const target = screen.getByText("اتریوم").closest("tr")!;
    const dataTransfer = { setData: vi.fn(), effectAllowed: "", dropEffect: "" };
    fireEvent.dragStart(screen.getByLabelText("جابه‌جایی بیت‌کوین"), { dataTransfer });
    fireEvent.dragOver(target, { dataTransfer });
    fireEvent.drop(target, { dataTransfer });
    expect(mutate).toHaveBeenCalledWith({ action: "position", scope, id: "btc", position: 2 });
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "انتقال به بالا" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "انتقال به پایین" })).not.toBeInTheDocument();
  });
  it("aligns actions with the left edge of the table", () => {
    render(<AdminCatalogView scope="expenseCategory" />);
    expect(screen.getByRole("columnheader", { name: "عملیات" })).toHaveStyle({ textAlign: "left" });
    const cell = screen.getAllByRole("button", { name: "ویرایش" })[0].closest("td")!;
    expect(cell).toHaveStyle({ textAlign: "left" });
    expect(cell.firstElementChild).toHaveStyle({ justifyContent: "flex-end" });
  });
  it("shows icons and category editing controls", () => {
    render(<AdminCatalogView scope="expenseCategory" />);
    expect(screen.getByRole("button", { name: "افزودن دسته" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "ویرایش" })).toHaveLength(2);
  });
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
    fireEvent.keyDown(within(eth).getByRole("button", { name: "جابه‌جایی اتریوم" }), { altKey: true, key: "ArrowUp" });
    expect(mutate).toHaveBeenCalledWith({ action: "position", scope: "marketItem", id: "eth", position: 1 });
  });
});
