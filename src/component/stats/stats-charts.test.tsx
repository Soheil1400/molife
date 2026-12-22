import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StatsCharts } from "@/component/stats-charts";
import { t } from "@/utils/i18n";

vi.mock("react-chartjs-2", () => ({
  Doughnut: () => <div data-testid="doughnut" />,
}));

vi.mock("@/component/providers", () => ({
  useApp: () => ({ dict: t("fa"), locale: "fa" }),
}));

const dict = t("fa");

afterEach(() => {
  cleanup();
});

describe("StatsCharts", () => {
  it("opens a category when its row is clicked", async () => {
    const user = userEvent.setup();
    const onSelectCategory = vi.fn();
    render(
      <StatsCharts
        categories={{ daily: 40000, cafe: 15000 }}
        onSelectCategory={onSelectCategory}
      />,
    );

    const dailyButtons = screen.getAllByRole("button", { name: new RegExp(dict.daily) });
    await user.click(dailyButtons[0]);
    expect(onSelectCategory).toHaveBeenCalledWith("daily");
  });
});
