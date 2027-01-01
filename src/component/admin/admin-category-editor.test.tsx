import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { AdminCategoryEditor } from "./admin-category-editor";
import type { ManagedCatalogEntry } from "@/model/admin";

const row: ManagedCatalogEntry = {
  id: "daily", fa: "روزانه", en: "Daily", state: "visible", sortOrder: 0, icon: "heart", color: "#f87171",
};

beforeEach(() => {
  if (!HTMLDialogElement.prototype.showModal) Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, writable: true, value: () => {} });
  if (!HTMLDialogElement.prototype.close) Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, writable: true, value: () => {} });
  vi.spyOn(HTMLDialogElement.prototype, "showModal").mockImplementation(function (this: HTMLDialogElement) { this.setAttribute("open", ""); });
  vi.spyOn(HTMLDialogElement.prototype, "close").mockImplementation(function (this: HTMLDialogElement) { this.removeAttribute("open"); });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("admin category edit dialog", () => {
  it("opens as a modal and saves an extended icon and preset color", () => {
    const onSave = vi.fn();
    render(<AdminCategoryEditor row={row} pending={false} onClose={vi.fn()} onSave={onSave} />);
    const dialog = screen.getByRole("dialog", { name: "ویرایش دسته" });
    expect(dialog).toHaveAttribute("open");
    fireEvent.click(within(dialog).getByRole("button", { name: "حیوان خانگی" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "رنگ #c6f54d" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "ذخیره" }));
    expect(onSave).toHaveBeenCalledWith({ fa: row.fa, en: row.en, icon: "pet", color: "#c6f54d" });
  });
  it("restores the original built-in icon and color when default buttons are pressed", () => {
    const onSave = vi.fn();
    render(<AdminCategoryEditor row={row} pending={false} onClose={vi.fn()} onSave={onSave} />);
    fireEvent.click(screen.getByRole("button", { name: "رنگ پیش‌فرض" }));
    fireEvent.click(screen.getByRole("button", { name: "آیکون پیش‌فرض" }));
    fireEvent.click(screen.getByRole("button", { name: "ذخیره" }));
    expect(onSave).toHaveBeenCalledWith({ fa: row.fa, en: row.en, icon: "", color: "#3b82f6" });
  });
});
