import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Busy } from "./admin-loading";

afterEach(cleanup);
describe("admin loading", () => {
  it("shows an indeterminate accessible circular progress indicator", () => {
    render(<Busy />);
    const indicator = screen.getByRole("progressbar", { name: "در حال دریافت اطلاعات" });
    expect(indicator).not.toHaveAttribute("aria-valuenow");
    expect(indicator.querySelector("svg circle")).not.toBeNull();
  });
  it("supports the entry loading label", () => {
    render(<Busy fullScreen label="در حال بررسی دسترسی" />);
    expect(screen.getByRole("progressbar", { name: "در حال بررسی دسترسی" })).toBeInTheDocument();
  });
});
