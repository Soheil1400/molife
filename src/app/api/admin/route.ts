import { isLoanEditScope } from "@/utils/loan-catalog-edits";
import { adminJson, requireAdmin, sameOriginAdminMutation } from "@/server/admin/auth";
import { changeCatalog, isCatalogScope, listManagedCatalog, saveGlobalCategory, saveLoanDetails } from "@/server/admin/catalog";
import { adminOverview, changeUser, getAdminUserDetails, listAdminUsers, resetAdminUserPassword, ADMIN_PAGE_SIZE } from "@/server/admin/users";
import { USER_SECTIONS, type UserSection } from "@/model/admin";
import { prisma } from "@/server/prisma";

function getPage(param: string | null) {
  const page = Number(param ?? 0);
  return Number.isSafeInteger(page) && page >= 0 && page <= 100_000 ? page : 0;
}

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return adminJson({ error: "دسترسی ادمین لازم است." }, 403);
  const params = new URL(request.url).searchParams;
  const view = params.get("view") ?? "overview";
  const page = getPage(params.get("page"));
  if (view === "overview") return adminJson(await adminOverview());
  if (view === "users") return adminJson(await listAdminUsers((params.get("q") ?? "").trim().slice(0, 100), params.get("filter") ?? "all", page));
  if (view === "user") {
    const id = params.get("id") ?? "";
    const section = params.get("section") ?? "bankAccounts";
    if (!id || id.length > 100 || !USER_SECTIONS.some(value => value === section)) return adminJson({ error: "درخواست نامعتبر." }, 400);
    const details = await getAdminUserDetails(admin.userId, id, section as UserSection, page);
    return details ? adminJson(details) : adminJson({ error: "کاربر پیدا نشد." }, 404);
  }
  if (view === "catalog") {
    const scope = params.get("scope");
    return isCatalogScope(scope) ? adminJson({ rows: await listManagedCatalog(scope) }) : adminJson({ error: "فهرست نامعتبر." }, 400);
  }
  if (view === "audit") {
    const [rows, count] = await Promise.all([
      prisma.adminAuditLog.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: ADMIN_PAGE_SIZE, skip: page * ADMIN_PAGE_SIZE }),
      prisma.adminAuditLog.count(),
    ]);
    return adminJson({ rows, count });
  }
  return adminJson({ error: "درخواست نامعتبر." }, 400);
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin || !sameOriginAdminMutation(request)) return adminJson({ error: "دسترسی ادمین لازم است." }, 403);
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== "string" || !body.id || body.id.length > 100) return adminJson({ error: "درخواست نامعتبر." }, 400);
  try {
    let ok = false;
    if (body.action === "resetPassword") {
      ok = await resetAdminUserPassword(admin.userId, body.id, body.password);
    } else if (body.action === "suspend" || body.action === "restore" || body.action === "deleteUser") {
      ok = await changeUser(admin.userId, body.id, body.action, typeof body.confirmation === "string" ? body.confirmation : undefined);
    } else if (isCatalogScope(body.scope)) {
      if (body.action === "editLoan" && isLoanEditScope(body.scope)) {
        ok = await saveLoanDetails(admin.userId, body.scope, body.id, body.metadata);
      } else if ((body.scope === "expenseCategory" || body.scope === "incomeCategory") && (body.action === "createCategory" || body.action === "editCategory")) {
        ok = await saveGlobalCategory(admin.userId, body.scope, body.id, body.action, body.metadata);
      } else if (body.action === "state" && ["visible", "hidden", "archived"].includes(body.state)) {
        ok = await changeCatalog(admin.userId, body.scope, body.id, { action: "state", state: body.state });
      } else if (body.action === "move" && (body.direction === "up" || body.direction === "down")) {
        ok = await changeCatalog(admin.userId, body.scope, body.id, { action: "move", direction: body.direction });
      } else if (body.action === "position" && Number.isSafeInteger(body.position) && body.position >= 1 && body.position <= 100_000) {
        ok = await changeCatalog(admin.userId, body.scope, body.id, { action: "position", position: body.position });
      }
    }
    return ok ? adminJson({ ok: true }) : adminJson({ error: "این تغییر مجاز نیست یا رکورد پیدا نشد." }, 400);
  } catch (error) {
    // Serialization conflicts are safe to retry; don't return DB internals to the client.
    console.error("Admin mutation failed", error instanceof Error ? error.name : "unknown");
    return adminJson({ error: "تغییر ذخیره نشد. دوباره تلاش کنید." }, 409);
  }
}
