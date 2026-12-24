import { describe, expect, it } from "vitest";
import { marketAxisLabel } from "@/utils/market-history";

describe("market axis direction", () => {
  it("isolates Persian compact number and unit in RTL on an LTR canvas", () => {
    expect(marketAxisLabel("۲ میلیون", "toman", "fa")).toBe("\u2067۲ میلیون\u2069");
    expect(marketAxisLabel("۴٫۵", "percent", "fa")).toBe("\u2067۴٫۵٪\u2069");
  });
  it("preserves English axis labels", () => {
    expect(marketAxisLabel("2M", "toman", "en")).toBe("2M");
    expect(marketAxisLabel("4.5", "percent", "en")).toBe("4.5%");
  });
});
