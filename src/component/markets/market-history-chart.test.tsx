import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MarketHistoryChart } from "./market-history-chart";

vi.mock("react-chartjs-2", () => ({
  Line: ({ data }: { data: { datasets: { data: { x: number; y: number }[] }[] } }) =>
    <div data-testid="history-chart">{JSON.stringify(data.datasets[0].data)}</div>,
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe("market daily chart", () => {
  it("requests intraday data only on selection and preserves longer history", async () => {
    const user = userEvent.setup();
    const t = Date.parse("2026-12-24T18:00:00Z") / 1000;
    const history = [{ t: t - 300, p: 100 }, { t, p: 105 }];
    const fetchMock = vi.fn(async () => Response.json({ id: "gold", history }));
    vi.stubGlobal("fetch", fetchMock);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}>
      <MarketHistoryChart id="gold" locale="fa" unit="usd"
        returnsState={{ id: "gold", month: 5, quarter: null, half: null, year: null, history: [{ t: t-30*86400, p: 80 }, { t, p: 100 }] }}
        labels={{ day: "روزانه", month: "ماهانه", quarter: "سه ماهه", half: "شش ماهه", year: "سالانه" }} />
    </QueryClientProvider>);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByTestId("history-chart")).toHaveTextContent('"y":80');
    await user.click(screen.getByRole("button", { name: "روزانه" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("id=gold&period=day"), expect.anything()));
    await waitFor(() => expect(screen.getByTestId("history-chart")).toHaveTextContent('"y":105'));
    expect(screen.getByRole("button", { name: "روزانه" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "ماهانه" }));
    expect(screen.getByTestId("history-chart")).toHaveTextContent('"y":80');
    client.clear();
  });
});
