import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ReportComparison } from "./report-comparison";

afterEach(cleanup);
const props = { locale: "fa" as const, hidden: false };

describe("report comparison", () => {
  it("uses the savings sticker and describes an expense reduction as savings", () => {
    render(<ReportComparison {...props} mode="expense" current={37000} previous={100000} />);
    const summary = screen.getByTestId("report-comparison");
    expect(summary).toHaveAttribute("data-tone", "positive");
    expect(summary).toHaveTextContent("هزینه‌هات کمتر شده و بیشتر سیو کردی.");
    expect(screen.getByText("هزینه‌هات کمتر شده و بیشتر سیو کردی.")).toHaveClass("text-[10px]", "leading-4");
    expect(summary).toHaveTextContent("۶۳٪");
    expect(summary.querySelector('[data-testid="report-comparison-percent"]')).toHaveClass("text-xs");
    expect(summary).toHaveTextContent("۶۳٬۰۰۰ تومان صرفه‌جویی");
    expect(summary.querySelector(".lucide-piggy-bank")).not.toBeNull();
  });
  it("uses a gentle warning rather than calling an increase a saving", () => {
    render(<ReportComparison {...props} mode="expense" current={163000} previous={100000} />);
    const summary = screen.getByTestId("report-comparison");
    expect(summary).toHaveAttribute("data-tone", "attention");
    expect(summary).toHaveTextContent("خرج‌ها بالا رفته");
    expect(summary).toHaveTextContent("۶۳٪");
    expect(summary.querySelector('[data-testid="report-comparison-percent"]')).toHaveClass("text-xs");
    expect(summary).not.toHaveTextContent("سیو");
  });
  it("treats income growth positively and income decline neutrally/cautiously", () => {
    const { rerender } = render(<ReportComparison {...props} mode="income" current={163000} previous={100000}/>);
    expect(screen.getByTestId("report-comparison")).toHaveAttribute("data-tone", "positive");
    expect(screen.getByTestId("report-comparison")).toHaveTextContent("درآمدت رشد کرده");
    rerender(<ReportComparison {...props} mode="income" current={37000} previous={100000}/>);
    expect(screen.getByTestId("report-comparison")).toHaveAttribute("data-tone", "attention");
    expect(screen.getByTestId("report-comparison")).toHaveTextContent("درآمد این بازه پایین‌تر بود");
    expect(screen.getByTestId("report-comparison")).not.toHaveTextContent("سیو");
  });
  it("does not calculate an unsupported percent for a zero baseline or disclose direction when hidden", () => {
    const { rerender } = render(<ReportComparison {...props} mode="expense" current={1000} previous={0}/>);
    expect(screen.getByTestId("report-comparison")).toHaveAttribute("data-tone", "neutral");
    expect(screen.getByTestId("report-comparison")).not.toHaveTextContent("٪");
    rerender(<ReportComparison {...props} mode="expense" current={1000} previous={1000}/>);
    expect(screen.getByTestId("report-comparison")).toHaveAttribute("data-tone", "neutral");
    expect(screen.getByTestId("report-comparison")).toHaveTextContent("همون روند قبلی");
    rerender(<ReportComparison {...props} hidden mode="expense" current={1000} previous={100000}/>);
    expect(screen.getByTestId("report-comparison")).toHaveAttribute("data-tone", "neutral");
    expect(screen.getByTestId("report-comparison")).toHaveTextContent("••••••");
    expect(screen.getByTestId("report-comparison")).not.toHaveTextContent("٪");
    expect(screen.getByTestId("report-comparison")).not.toHaveTextContent("سیو");
  });
});
