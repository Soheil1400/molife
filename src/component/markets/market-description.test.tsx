import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { MarketDescription } from "@/component/markets/market-description";
import { onlineSilverPlatform } from "@/utils/online-silver-platforms";
import { onlineGoldPlatform, platformFields } from "@/utils/online-gold-platforms";
import { fundAllocation } from "@/utils/fund-allocations";
import { MARKET_CATALOG } from "@/server/market-seed-catalog";

afterEach(cleanup);

describe("MarketDescription", () => {
  it("replaces old paragraphs with all structured fields for an online gold platform", async () => {
    const platform = onlineGoldPlatform("milli")!;
    const { container } = render(<MarketDescription title="توضیحات" lines={["متن قدیمی"]} platform={platform} />);
    expect(screen.queryByText("متن قدیمی")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "توضیحات" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "وام و اعتبار" })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-platform-field]")).toHaveLength(Object.keys(platformFields).length);
    const deposit = container.querySelector('[data-platform-field="deposit"]') as HTMLElement;
    expect(within(deposit).getByText(/۲۰۰ میلیون تومان روزانه/)).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(within(container.querySelector('[data-platform-field="loan"]') as HTMLElement).getByText("اطلاعات ندارد")).toHaveClass("text-danger");
    expect(container.querySelector('[data-platform-field="installments"]')).toHaveTextContent("۳۰۰ میلیون تومان");
    expect(screen.getByText(/آخرین بررسی:/)).toHaveTextContent("دی ۱۴۰۵");
  });
  it("renders a silver-specific default-open services drawer without inheriting gold loans", () => {
    const { container } = render(<MarketDescription title="توضیحات" lines={[]} platform={onlineSilverPlatform("os_melligold")} />);
    expect(screen.getByRole("region", { name: "خدمات نقره" })).toBeInTheDocument();
    expect(screen.getByText("وام نقدی با وثیقه نقره")).toBeInTheDocument();
    expect(screen.getByText("خرید قسطی نقره")).toBeInTheDocument();
    expect(container.querySelector('[data-platform-field="installments"]')).toHaveTextContent("۴۰۰ میلیون تومان");
    expect(within(container.querySelector('[data-platform-field="loan"]') as HTMLElement).getByText("اطلاعات ندارد")).toHaveClass("text-danger");
  });
  it("provides all ten fields, both languages, and provenance for every gold platform", () => {
    const items = MARKET_CATALOG.filter(item => item.category === "onlineGold");
    expect(items).toHaveLength(8);
    for (const item of items) {
      const platform = onlineGoldPlatform(item.id)!;
      expect(Object.keys(platform.facts).sort()).toEqual(Object.keys(platformFields).sort());
      for (const fact of Object.values(platform.facts)) {
        expect(fact.value.fa.length).toBeGreaterThan(0);
        expect(fact.value.en.length).toBeGreaterThan(0);
        if (fact.evidence !== "unknown") expect(fact.source?.href).toMatch(/^https:\/\//);
        else expect(fact.value.fa).toBe("تأیید نشده");
      }
    }
    expect(onlineGoldPlatform("btc")).toBeUndefined();
  });
  it("marks external reports and old data without implying official confirmation", async () => {
    const { container } = render(<MarketDescription title="Description" locale="en" lines={[]} platform={onlineGoldPlatform("wallgold")} />);
    expect(container.querySelector('[data-platform-field="buyFee"]')).toHaveTextContent("third-party source");
    expect(container.querySelector('[data-platform-field="withdrawal"]')).toHaveTextContent("24 Dec 2026");
    expect(screen.queryByText("Reported")).not.toBeInTheDocument();
    expect(screen.queryByText("Previous")).not.toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.getByRole("region", { name: "Loans and credit" }).parentElement).toHaveAttribute("dir", "ltr");
  });

  it("defaults to open and can still be collapsed", async () => {
    const user = userEvent.setup();
    render(
      <MarketDescription
        title="توضیحات"
        lines={[
          "بیت‌کوین اولین و بزرگ‌ترین رمزارز دنیاست.",
          "عرضه آن محدود است و گاهی طلای دیجیتال نامیده می‌شود.",
        ]}
      />,
    );

    const toggle = screen.getByRole("button", { name: "توضیحات" });
    const detail = screen.getByText(/طلای دیجیتال/);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(detail.closest("[inert]")).toBeNull();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(detail.closest("[inert]")).toBeTruthy();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(detail.closest("[inert]")).toBeNull();
  });
  it("uses fund-specific gold allocation, preserving zero and unknown values", () => {
    render(<MarketDescription title="توضیحات" lines={[]} fund={{ id: "gf_ayar", category: "goldFunds" }} />);
    const section = screen.getByRole("region", { name: "ترکیب دارایی‌ها" });
    expect(within(section).getByText("شمش طلا")).toBeInTheDocument();
    expect(within(section).getByText("۸۸٫۲٪")).toBeInTheDocument();
    expect(fundAllocation("gf_ganj", "goldFunds")?.rows.find(r => r.key === "coin")?.percent).toBe(0);
    expect(fundAllocation("gf_mehrgold", "goldFunds")?.rows.find(r => r.key === "silver")?.percent).toBeNull();
  });
  it("uses dated fixed income figures and identifies the undisclosed remainder", () => {
    render(<MarketDescription title="توضیحات" lines={[]} fund={{ id: "fi_yaghout", category: "iranFixedIncome" }} />);
    expect(screen.getByText("اوراق با درآمد ثابت")).toBeInTheDocument();
    expect(screen.getByText("۴۳٫۵۹٪")).toBeInTheDocument();
    expect(screen.getByText("سهم تفکیک‌نشده")).toBeInTheDocument();
    expect(screen.getByText(/۵ دی ۱۴۰۵/)).toBeInTheDocument();
    expect(fundAllocation("fi_tadavom", "iranFixedIncome")?.rows.find(r => r.key === "equityCommodity")?.percent).toBeNull();
  });
  it("shows a clear missing-data state rather than invented percentages", () => {
    render(<MarketDescription title="توضیحات" lines={[]} fund={{ id: "gf_medal", category: "goldFunds" }} />);
    expect(screen.getByText("درصد ترکیب دارایی این صندوق در دسترس نیست.")).toBeInTheDocument();
  });
  it("covers every catalog fund except the explicitly missing gold symbol", () => {
    const gold = MARKET_CATALOG.filter(item => item.category === "goldFunds");
    const fixed = MARKET_CATALOG.filter(item => item.category === "iranFixedIncome");
    expect(gold.filter(item => !fundAllocation(item.id, "goldFunds")).map(item => item.id)).toEqual(["gf_medal"]);
    expect(fixed).toHaveLength(31);
    expect(fixed.every(item => fundAllocation(item.id, "iranFixedIncome"))).toBe(true);
  });
});
