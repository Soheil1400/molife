import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MarketHistoryChart } from "./market-history-chart";

vi.mock("react-chartjs-2", () => ({
  Line: ({ data, dir }: { dir?: string; data: { datasets: { data: { x: number; y: number }[] }[] } }) =>
    <div dir={dir} data-testid="history-chart">{JSON.stringify(data.datasets[0].data)}</div>,
}));
afterEach(cleanup);

describe("market history chart", () => {
  it("shows exactly four periods and switches between the original monthly and yearly history", async () => {
    const user = userEvent.setup();
    const t = Date.parse("2026-12-24T18:00:00Z") / 1000;
    render(<MarketHistoryChart locale="fa" unit="usd"
      returnsState={{ id: "gold", month: 5, quarter: null, half: null, year: null,
        history: [{ t: t-365*86400, p: 50 }, { t: t-30*86400, p: 80 }, { t, p: 100 }] }}
      labels={{ month: "۱ ماه", quarter: "۳ ماه", half: "۶ ماه", year: "۱ سال" }} />);
    const group = within(screen.getByRole("group", { name: "بازهٔ نمودار" }));
    expect(group.getAllByRole("button")).toHaveLength(4);
    expect(group.queryByRole("button", { name: "روزانه" })).not.toBeInTheDocument();
    expect(group.getByRole("button", { name: "۱ ماه" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("history-chart")).toHaveTextContent('"y":80');
    expect(screen.getByTestId("history-chart")).toHaveAttribute("dir", "rtl");
    expect(screen.getByTestId("history-chart").parentElement).toHaveAttribute("dir", "ltr");
    await user.click(group.getByRole("button", { name: "۱ سال" }));
    expect(group.getByRole("button", { name: "۱ سال" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("history-chart")).toHaveTextContent('"y":50');
  });
});
