/** @vitest-environment node */
import { beforeEach, describe, expect, it, vi } from "vitest";
const { requireAdmin, listManagedCatalog, changeCatalog, changeUser, saveGlobalCategory } = vi.hoisted(() => ({
  requireAdmin: vi.fn(), listManagedCatalog: vi.fn(), changeCatalog: vi.fn(), changeUser: vi.fn(), saveGlobalCategory: vi.fn(),
}));
vi.mock("@/server/admin/auth", async importOriginal => ({ ...await importOriginal<typeof import("@/server/admin/auth")>(), requireAdmin }));
vi.mock("@/server/admin/catalog", () => ({ isCatalogScope: (scope: unknown) => scope === "marketItem" || scope === "expenseCategory", listManagedCatalog, changeCatalog, saveGlobalCategory }));
vi.mock("@/server/admin/users", () => ({ adminOverview: vi.fn(), getAdminUserDetails: vi.fn(), listAdminUsers: vi.fn(), changeUser, ADMIN_PAGE_SIZE: 25 }));
vi.mock("@/server/prisma", () => ({ prisma: {} }));
import { GET, POST } from "./route";

describe("admin route", () => {
  beforeEach(() => vi.resetAllMocks());
  const url = "https://molife.example/api/admin";
  const request = (body: object, origin = "https://molife.example") => new Request(url, { method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify(body) });
  it("blocks unauthenticated access before reading or writing data", async () => {
    requireAdmin.mockResolvedValue(null);
    expect((await GET(new Request(url + "?view=catalog&scope=marketItem"))).status).toBe(403);
    expect((await POST(request({ action: "state", scope: "marketItem", id: "btc", state: "archived" }))).status).toBe(403);
    expect(listManagedCatalog).not.toHaveBeenCalled();
    expect(changeCatalog).not.toHaveBeenCalled();
  });
  it("rejects cross-origin requests and unrecognized payloads", async () => {
    requireAdmin.mockResolvedValue({ userId: "admin" });
    expect((await POST(request({ action: "state", scope: "marketItem", id: "btc", state: "hidden" }, "https://evil.example"))).status).toBe(403);
    expect((await POST(request({ action: "state", scope: "unknown", id: "btc", state: "hidden" }))).status).toBe(400);
    expect(changeCatalog).not.toHaveBeenCalled();
  });
  it("allows global category edits only through an authorized same-origin admin", async () => {
    const metadata = { fa: "حیوان خانگی", en: "Pets", icon: "heart", color: "#34d399" };
    const body = { action: "createCategory", scope: "expenseCategory", id: "new", metadata };
    requireAdmin.mockResolvedValue(null);
    expect((await POST(request(body))).status).toBe(403);
    requireAdmin.mockResolvedValue({ userId: "admin" });
    expect((await POST(request(body, "https://evil.example"))).status).toBe(403);
    expect(saveGlobalCategory).not.toHaveBeenCalled();
    saveGlobalCategory.mockResolvedValue(true);
    expect((await POST(request(body))).status).toBe(200);
    expect(saveGlobalCategory).toHaveBeenCalledWith("admin", "expenseCategory", "new", "createCategory", metadata);
  });
  it("uses the verified admin actor instead of a client-supplied identity", async () => {
    requireAdmin.mockResolvedValue({ userId: "admin" });
    changeCatalog.mockResolvedValue(true);
    const response = await POST(request({ actorId: "other", action: "state", scope: "marketItem", id: "btc", state: "hidden" }));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(changeCatalog).toHaveBeenCalledWith("admin", "marketItem", "btc", { action: "state", state: "hidden" });
  });
});
