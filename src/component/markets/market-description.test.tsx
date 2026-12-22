import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MarketDescription } from "@/component/markets/market-description";

describe("MarketDescription", () => {
  it("keeps the description closed until the header is clicked", async () => {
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
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(detail.closest("[inert]")).toBeTruthy();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(detail.closest("[inert]")).toBeNull();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(detail.closest("[inert]")).toBeTruthy();
  });
});
