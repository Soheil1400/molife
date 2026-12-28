import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AssetGroupCard, AssetGroupDetailDrawer } from "@/component/assets/asset-group-card";
import { t } from "@/utils/i18n";
import type { AssetGroup } from "@/model/asset";

const dict = t("fa");
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const group: AssetGroup = {
  type: "usdt",
  quantity: 350,
  liveValue: 102655000,
  pnl: -945000,
  lots: [
    {
      id: "1",
      name: "تتر",
      type: "usdt",
      quantity: 100,
      buyPrice: 286000,
      manualValue: null,
      liveValue: 29330000,
      costValue: 28600000,
      pnl: 730000,
      buyCurrency: "toman",
    },
  ],
};

describe("AssetGroupCard", () => {
  it("opens purchase details from the asset itself without showing inline lots", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <AssetGroupCard
        group={group}
        label={dict.usdt}
        locale="fa"
        dict={dict}
        editing={false}
        onOpen={onOpen}
        onDeleteGroup={vi.fn()}
      />,
    );

    expect(screen.getByText(dict.usdt)).toBeInTheDocument();
    expect(screen.getByText(/۳۵۰ تتر/)).toHaveClass("mt-1");
    expect(screen.queryByText(/۱۰۰ تتر/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: `${dict.usdt} · ${dict.purchases}` }));
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it("shows optional cash account names inside individual cash lots", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const cashGroup: AssetGroup = { ...group, type: "cash", lots: [
      { ...group.lots[0], type: "cash", name: "حساب ملت" },
      { ...group.lots[0], id: "2", type: "cash", name: "نقد" },
    ] };
    render(<AssetGroupDetailDrawer group={cashGroup} label={dict.cash} locale="fa" dict={dict} visible onClose={vi.fn()} onEditLot={vi.fn()} onDeleteLot={vi.fn()} />);
    expect(screen.getByText("حساب ملت")).toBeInTheDocument();
    expect(screen.getAllByText("نقد")).toHaveLength(1);
  });
  it("keeps lot edit and delete actions inside the bottom drawer", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(
      <AssetGroupDetailDrawer group={group} label={dict.usdt} locale="fa" dict={dict}
        visible onClose={vi.fn()} onEditLot={onEdit} onDeleteLot={onDelete} />,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/۱۰۰ تتر/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: dict.editAsset }));
    expect(onEdit).toHaveBeenCalledWith(group.lots[0]);
    await user.click(screen.getByRole("button", { name: dict.delete }));
    expect(onDelete).toHaveBeenCalledWith(group.lots[0]);
  });
});
