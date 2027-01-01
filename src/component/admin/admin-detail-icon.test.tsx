import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AdminDetailIcon } from "./admin-detail-icon";

afterEach(cleanup);
describe("admin detail row visualization", () => {
  it("renders existing images for banks and market symbols", () => {
    const { container, rerender } = render(<AdminDetailIcon visual={{ kind: "bank", logo: "/brands/banks/blubank.png" }} />);
    expect(container.querySelector("img")).not.toBeNull();
    rerender(<AdminDetailIcon visual={{ kind: "asset", type: "btc", logo: "/brands/bitcoin.svg" }} />);
    expect(container.querySelector("img")?.getAttribute("src")).toContain("bitcoin.svg");
  });
  it("renders category icons and a fallback for unknown bank or provider", () => {
    const { container, rerender } = render(<AdminDetailIcon visual={{ kind: "category", category: "daily", icon: "pet", color: "#34d399" }} />);
    expect(container.querySelector("svg")).not.toBeNull();
    rerender(<AdminDetailIcon visual={{ kind: "bank" }} />);
    expect(container.querySelector("svg")).not.toBeNull();
    rerender(<AdminDetailIcon visual={{ kind: "provider", provider: "unknown" }} />);
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
