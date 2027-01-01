import { prisma } from "@/server/prisma";
import { DEMO_EMAIL } from "@/utils/demo-profile";
import { bankBrandLabel } from "@/utils/bank-brands";
import { t } from "@/utils/i18n";
import type { Dictionary } from "@/model/i18n";
import type { AdminDetailRow, UserSection } from "@/model/admin";
import type { Prisma } from "@/generated/prisma/client";

export const ADMIN_PAGE_SIZE = 25;
const listSelect = {
  id: true, name: true, lastName: true, email: true, isAdmin: true, disabledAt: true, createdAt: true,
  _count: { select: { transactions: true, assets: true, bankAccounts: true, loanPlans: true, installmentPlans: true, debts: true, transactionCategories: true } },
} as const;

export async function adminOverview() {
  const [users, activeUsers, suspendedUsers, transactions, bankAccounts, assets, loans, markets, audit] = await Promise.all([
    prisma.user.count({ where: { isAdmin: false, email: { not: DEMO_EMAIL } } }),
    prisma.user.count({ where: { isAdmin: false, disabledAt: null, email: { not: DEMO_EMAIL } } }),
    prisma.user.count({ where: { isAdmin: false, disabledAt: { not: null }, email: { not: DEMO_EMAIL } } }),
    prisma.transaction.count(), prisma.bankAccount.count(), prisma.asset.count(), prisma.loanPlan.count(),
    prisma.marketItem.count(), prisma.adminAuditLog.findMany({ take: 8, orderBy: [{ createdAt: "desc" }, { id: "desc" }] }),
  ]);
  return { users, activeUsers, suspendedUsers, transactions, bankAccounts, assets, loans, markets, audit };
}

export async function listAdminUsers(search: string, filter: string, page: number) {
  const where: Prisma.UserWhereInput = {
    ...(search ? { OR: ["name", "lastName", "email"].map(field => ({ [field]: { contains: search, mode: "insensitive" } })) } : {}),
    ...(filter === "active" ? { disabledAt: null, isAdmin: false, email: { not: DEMO_EMAIL } }
      : filter === "suspended" ? { disabledAt: { not: null }, isAdmin: false }
      : filter === "admin" ? { isAdmin: true } : {}),
  };
  const [rows, count] = await Promise.all([
    prisma.user.findMany({ where, select: listSelect, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: ADMIN_PAGE_SIZE, skip: page * ADMIN_PAGE_SIZE }),
    prisma.user.count({ where }),
  ]);
  return { rows, count };
}

const fa = t("fa");
const label = (id: string) => fa[id as keyof Dictionary] ?? id;
const jalali = (year: number, month: number, day: number) => `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`;
export async function getAdminUserDetails(actorId: string, id: string, section: UserSection, page: number) {
  const user = await prisma.user.findUnique({
    where: { id }, select: { ...listSelect, job: true, age: true, goalTitle: true, goalAmount: true },
  });
  if (!user) return null;
  const where = { userId: id };
  const pagination = { take: ADMIN_PAGE_SIZE, skip: page * ADMIN_PAGE_SIZE };
  const recent = { ...pagination, where, orderBy: [{ createdAt: "desc" as const }, { id: "desc" as const }] };
  let rows: AdminDetailRow[];
  switch (section) {
    case "bankAccounts":
      rows = (await prisma.bankAccount.findMany({ ...pagination, where, orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: { id: true, name: true, bankSlug: true, balance: true, lastFourDigits: true, isDefault: true } }))
        .map(row => ({ id: row.id, name: row.name, secondary: bankBrandLabel(row.bankSlug, "fa") + (row.lastFourDigits ? " · •••• " + row.lastFourDigits : ""),
          amount: row.balance.toString(), status: row.isDefault ? "پیش‌فرض" : undefined }));
      break;
    case "transactions": {
      const [transactions, custom] = await Promise.all([
        prisma.transaction.findMany({ ...pagination, where, orderBy: [{ date: "desc" }, { id: "desc" }],
          select: { id: true, name: true, type: true, category: true, amount: true, jalaliYear: true, jalaliMonth: true, jalaliDay: true,
            loanPlanId: true, loanPaidAt: true, installmentPlanId: true, installmentPaidAt: true, account: { select: { name: true } } } }),
        prisma.transactionCategory.findMany({ where, select: { id: true, name: true } }),
      ]);
      const categories = new Map(custom.map(item => [item.id, item.name]));
      rows = transactions.map(row => ({
        id: row.id, name: row.name, secondary: [categories.get(row.category) ?? label(row.category), row.account?.name].filter(Boolean).join(" · "),
        amount: row.amount, date: jalali(row.jalaliYear, row.jalaliMonth, row.jalaliDay),
        status: row.loanPlanId ? (row.loanPaidAt ? "قسط وام پرداخت شده" : "قسط وام پرداخت نشده")
          : row.installmentPlanId ? (row.installmentPaidAt ? "قسط پرداخت شده" : "قسط پرداخت نشده") : label(row.type),
      }));
      break;
    }
    case "assets":
      rows = (await prisma.asset.findMany({ ...recent, select: { id: true, name: true, type: true, quantity: true, buyPrice: true, manualValue: true } }))
        .map(row => ({ id: row.id, name: row.name, secondary: `${row.type} · مقدار: ${row.quantity.toLocaleString("fa-IR")}`, amount: row.buyPrice ?? row.manualValue,
          status: row.buyPrice == null && row.manualValue == null ? "قیمت ثبت نشده" : "قیمت ثبت‌شده (نه ارزش روز)" }));
      break;
    case "loanPlans":
      rows = (await prisma.loanPlan.findMany({ ...recent, select: { id: true, bank: true, principal: true, months: true, monthlyPayment: true, startYear: true, startMonth: true, startDay: true,
        _count: { select: { transactions: { where: { loanPaidAt: { not: null } } } } } } }))
        .map(row => ({ id: row.id, name: bankBrandLabel(row.bank, "fa"), secondary: `${row.months} ماه · قسط ${row.monthlyPayment.toLocaleString("fa-IR")} تومان`, amount: row.principal,
          date: jalali(row.startYear, row.startMonth, row.startDay), status: `${row._count.transactions} از ${row.months} قسط پرداخت شده` }));
      break;
    case "installmentPlans":
      rows = (await prisma.installmentPlan.findMany({ ...recent, select: { id: true, name: true, totalAmount: true, provider: true, purchaseYear: true, purchaseMonth: true, purchaseDay: true } }))
        .map(row => ({ id: row.id, name: row.name, secondary: label(row.provider), amount: row.totalAmount, date: jalali(row.purchaseYear, row.purchaseMonth, row.purchaseDay) }));
      break;
    case "debts":
      rows = (await prisma.debt.findMany({ ...recent, select: { id: true, name: true, amount: true, kind: true, settledAt: true, jalaliYear: true, jalaliMonth: true, jalaliDay: true } }))
        .map(row => ({ id: row.id, name: row.name, amount: row.amount, secondary: label(row.kind), date: jalali(row.jalaliYear, row.jalaliMonth, row.jalaliDay), status: row.settledAt ? "تسویه شده" : "تسویه نشده" }));
      break;
    case "transactionCategories":
      rows = (await prisma.transactionCategory.findMany({ ...recent, select: { id: true, name: true, type: true, icon: true } }))
        .map(row => ({ id: row.id, name: row.name, secondary: label(row.type), status: row.icon }));
      break;
  }
  await prisma.adminAuditLog.create({ data: { actorId, action: "viewUser", target: `${id}:${section}` } });
  return { user, rows, count: user._count[section] };
}

export async function changeUser(actorId: string, id: string, action: "suspend" | "restore" | "deleteUser", confirmation?: string) {
  if (actorId === id) return false;
  return prisma.$transaction(async tx => {
    const user = await tx.user.findUnique({ where: { id }, select: { email: true, isAdmin: true, disabledAt: true } });
    if (!user || user.isAdmin || user.email === DEMO_EMAIL) return false;
    const where = { id, isAdmin: false, email: { not: DEMO_EMAIL } };
    if (action === "deleteUser") {
      // Deletion requires prior suspension and deliberate re-entry of the exact email.
      if (!user.disabledAt || confirmation !== user.email) return false;
      const result = await tx.user.deleteMany({ where: { ...where, disabledAt: { not: null }, AND: { email: confirmation } } });
      if (!result.count) return false;
    } else {
      const result = await tx.user.updateMany({
        where: { ...where, disabledAt: action === "suspend" ? null : { not: null } },
        data: action === "suspend" ? { disabledAt: new Date(), sessionVersion: { increment: 1 } } : { disabledAt: null },
      });
      if (!result.count) return false;
    }
    await tx.adminAuditLog.create({ data: { actorId, action, target: id } });
    return true;
  }, { isolationLevel: "Serializable" });
}
