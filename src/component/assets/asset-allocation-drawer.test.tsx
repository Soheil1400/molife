import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { t } from "@/utils/i18n";
import { AssetAllocationDrawer } from "./asset-allocation-drawer";
import type { MarketCatalogItem } from "@/model/market";
vi.mock("react-chartjs-2", () => ({ Doughnut: () => <div data-testid="allocation-chart" /> }));
vi.mock("@/component/providers", () => ({ useApp: () => ({ dict: t("en"), locale: "en" }) }));
afterEach(cleanup);
const item = (id: string): MarketCatalogItem => ({ id, category: "crypto", unit: "usd", fa: id, en: id, logo: "", descriptionFa: "", descriptionEn: "" });
describe("asset allocation drawer", () => {
  it("switches between symbols and categories with the correct percentages", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    render(<AssetAllocationDrawer groups={[{ type: "btc", liveValue: 30, quantity: 1, pnl: null, lots: [] }, { type: "eth", liveValue: 20, quantity: 1, pnl: null, lots: [] }, { type: "cash", liveValue: 50, quantity: 50, pnl: null, lots: [] }]} catalog={{ btc: item("btc"), eth: item("eth") }} categories={[{ id: "crypto", fa: "کریپتو", en: "Crypto" }]} locale="en" dict={t("en")} visible onClose={close} />);
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByTestId("allocation-chart")).toBeInTheDocument();
    expect(dialog.getByText("30%")).toBeInTheDocument();
    await user.click(dialog.getByRole("button", { name: "Category" }));
    expect(dialog.getByRole("button", { name: "Category" })).toHaveAttribute("aria-pressed", "true");
    expect(dialog.getByText("Crypto")).toBeInTheDocument();
    expect(dialog.getAllByText("50%")).toHaveLength(2);
    expect(dialog.queryByText("30%")).not.toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(close).toHaveBeenCalledOnce();
  });
});
