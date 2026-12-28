import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CollateralGuideCategory, CollateralGuideHub } from "./collateral-guide";
import { COLLATERAL_KEYS, COLLATERAL_OFFERS, collateralOffers } from "@/utils/collateral-loans";
import { t } from "@/utils/i18n";

vi.mock("@/component/providers", () => ({ useApp: () => ({ dict: t("fa"), locale: "fa" }) }));
afterEach(cleanup);

describe("collateral loan guide", () => {
  it("renders five linked categories with unique offer ids and correct route counts", () => {
    render(<CollateralGuideHub />);
    const nav = screen.getByRole("navigation", { name: "راهنمای وام وثیقه‌ای" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(5);
    expect(new Set(COLLATERAL_OFFERS.map(offer => offer.id)).size).toBe(COLLATERAL_OFFERS.length);
    for (const [index, category] of COLLATERAL_KEYS.entries()) {
      expect(links[index]).toHaveAttribute("href", `/loans/collateral/${category}`);
      expect(collateralOffers(category).length).toBeGreaterThan(0);
    }
  });

  it("does not show unrelated crypto plans in gold; opens details with source and missing terms", async () => {
    render(<CollateralGuideCategory category="gold" />);
    expect(screen.queryByRole("heading", { name: "بیت‌پین" })).not.toBeInTheDocument();
    const card = screen.getByRole("heading", { name: "ملی‌گلد" }).closest("article")!;
    expect(within(card).getByText("تا ۲۰۰ میلیون تومان")).toBeInTheDocument();
    expect(within(card).getByText("نامشخص")).toBeInTheDocument();
    expect(card.querySelector("img")).toHaveAttribute("src", "/brands/melligold.png");
    const detail = within(card).getByRole("button", { name: "شرایط کامل" });
    await userEvent.click(detail);
    expect(detail).toHaveAttribute("aria-expanded", "true");
    expect(within(card).getByRole("link", { name: "منبع شرایط اعلام‌شده" })).toHaveAttribute("href", "https://www.agah.news/news/281600/detail");
    expect(within(card).getByText("نسبت وام به وثیقه")).toBeInTheDocument();
  });

  it("filters by credit type and keeps document-only offers explicitly marked", async () => {
    render(<CollateralGuideCategory category="crypto" />);
    const filters = screen.getByRole("button", { name: "اعتبار خرید" });
    await userEvent.click(filters);
    expect(filters).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("بیت‌لون؛ وام نقدی")).not.toBeInTheDocument();
    const card = screen.getByText("بیت‌لون؛ ونسی").closest("article")!;
    expect(within(card).getByText("فایل ارسالی؛ تأیید مستقل نشده")).toBeInTheDocument();
  });

  it("distinguishes digital silver and lists only offers classified for the category", () => {
    render(<CollateralGuideCategory category="silver" />);
    expect(screen.getByRole("heading", { name: "کاریزما" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "والکس" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "ملی‌گلد" })).not.toBeInTheDocument();
  });
});
