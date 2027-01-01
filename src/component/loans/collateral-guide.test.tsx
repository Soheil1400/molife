import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CollateralGuideCategory, CollateralGuideHub } from "./collateral-guide";
import { COLLATERAL_KEYS, COLLATERAL_OFFERS, collateralOffers } from "@/utils/collateral-loans";
import { t } from "@/utils/i18n";

vi.mock("@/utils/use-loan-catalog", () => ({ useLoanCatalog: () => ({ data: undefined }) }));
vi.mock("@/component/providers", () => ({ useApp: () => ({ dict: t("fa"), locale: "fa" }) }));
afterEach(cleanup);

describe("collateral loan guide", () => {
  it("renders three linked categories with no purchase credits and correct route counts", () => {
    render(<CollateralGuideHub />);
    const nav = screen.getByRole("navigation", { name: "راهنمای وام وثیقه‌ای" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(new Set(COLLATERAL_OFFERS.map(offer => offer.id)).size).toBe(COLLATERAL_OFFERS.length);
    expect(COLLATERAL_OFFERS.some(offer => offer.kind === "purchase")).toBe(false);
    for (const [index, category] of COLLATERAL_KEYS.entries()) {
      expect(links[index]).toHaveAttribute("href", `/loans/collateral/${category}`);
      expect(collateralOffers(category).length).toBeGreaterThan(0);
    }
    expect(screen.queryByRole("link", { name: /تومان و سپرده/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /سهام و صندوق‌های بورسی/ })).not.toBeInTheDocument();
  });

  it("does not show removed offers or unrelated crypto plans in gold; opens details with source", async () => {
    render(<CollateralGuideCategory category="gold" />);
    expect(screen.queryByRole("heading", { name: "بیت‌پین" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "بانک کارگشایی" })).not.toBeInTheDocument();
    expect(screen.queryByText("اعتبار فوری")).not.toBeInTheDocument();
    const card = screen.getByRole("heading", { name: "ملی‌گلد" }).closest("article")!;
    expect(within(card).getByText("تا ۲۰۰ میلیون تومان")).toBeInTheDocument();
    expect(within(card).getByText("حدود ۶٪ ماهانه")).toBeInTheDocument();
    expect(card.querySelector("img")).toHaveAttribute("src", "/brands/melligold.png");
    const detail = within(card).getByRole("button", { name: "شرایط کامل" });
    await userEvent.click(detail);
    expect(detail).toHaveAttribute("aria-expanded", "true");
    expect(within(card).getByRole("link", { name: "منبع شرایط اعلام‌شده" })).toHaveAttribute("href", "https://www.agah.news/news/281600/detail");
    expect(within(card).getByText("نسبت وام به وثیقه")).toBeInTheDocument();
  });

  it("filters by credit type without purchase credit options and keeps removed offers absent", async () => {
    render(<CollateralGuideCategory category="crypto" />);
    expect(screen.queryByRole("button", { name: "اعتبار خرید" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "رمزینکس" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "او‌ام‌پی فینکس" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "والکس" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "تبدیل" })).not.toBeInTheDocument();
    const filters = screen.getByRole("button", { name: "رمزارزی" });
    await userEvent.click(filters);
    expect(filters).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("بیت‌لون؛ وام نقدی")).not.toBeInTheDocument();
    expect(screen.getByText("اعتبار رمزارزی نوبیفای")).toBeInTheDocument();
  });

  it("lists only offers classified for silver", () => {
    render(<CollateralGuideCategory category="silver" />);
    expect(screen.getByRole("heading", { name: "کاریزما" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "والکس" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "ملی‌گلد" })).not.toBeInTheDocument();
  });
});
