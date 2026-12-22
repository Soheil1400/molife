import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReturnsGrid } from "@/component/markets/returns-grid";

describe("ReturnsGrid", () => {
  it("shows period returns", () => {
    render(
      <ReturnsGrid
        locale="en"
        monthLabel="1M"
        quarterLabel="3M"
        halfLabel="6M"
        yearLabel="1Y"
        returnsState={{
          id: "wallgold",
          month: 7.14,
          quarter: 4.66,
          half: 52.79,
          year: 71.75,
        }}
      />,
    );

    expect(screen.getByText("1M")).toBeInTheDocument();
    expect(screen.getByText("+7.14%")).toBeInTheDocument();
    expect(screen.getByText("+71.75%")).toBeInTheDocument();
  });
});
