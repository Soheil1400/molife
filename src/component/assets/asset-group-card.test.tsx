import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AssetGroupCard } from "@/component/assets/asset-group-card";
import { t } from "@/utils/i18n";
import type { AssetGroup } from "@/model/asset";

const dict = t("fa");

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
  it("shows the group and expands purchases", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const { rerender } = render(
      <AssetGroupCard
        group={group}
        label={dict.usdt}
        locale="fa"
        dict={dict}
        editing={false}
        expanded={false}
        onToggle={onToggle}
        onDeleteGroup={vi.fn()}
        onEditLot={vi.fn()}
        onDeleteLot={vi.fn()}
      />,
    );

    expect(screen.getByText(dict.usdt)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: dict.purchases }));
    expect(onToggle).toHaveBeenCalledOnce();

    rerender(
      <AssetGroupCard
        group={group}
        label={dict.usdt}
        locale="fa"
        dict={dict}
        editing={false}
        expanded
        onToggle={onToggle}
        onDeleteGroup={vi.fn()}
        onEditLot={vi.fn()}
        onDeleteLot={vi.fn()}
      />,
    );
    expect(screen.getByText(/۱۰۰ تتر/)).toBeInTheDocument();
  });
});
