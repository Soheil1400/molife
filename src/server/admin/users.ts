import { hash } from "bcryptjs";
import { prisma } from "@/server/prisma";
import { DEMO_EMAIL } from "@/utils/demo-profile";
import { bankBrand, bankBrandLabel } from "@/utils/bank-brands";
import { quoteIdForAsset } from "@/utils/assets";
import { getCatalogPreferences } from "@/server/catalog-preferences";
import { globalCategoryEntries } from "@/server/global-transaction-categories";
import { t } from "@/utils/i18n";
import type { Dictionary } from "@/model/i18n";
import type { AdminDetailRow, AdminDetailVisual, UserSection } from "@/model/admin";
import type { Prisma } from "@/generated/prisma/client";

export const ADMIN_PAGE_SIZE = 25;
const listSelect = {
  id: true, name: true, lastName: true, email: true, isAdmin: true, disabledAt: true, createdAt: true, lastSeenAt: true,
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
async function bankVisuals(ids: string[]) {
  const unique = [...new Set(ids.filter(Boolean))];
  const banks = unique.length ? await prisma.bank.findMany({ where: { id: { in: unique } }, select: { id: true, logo: true } }) : [];
  const logos = new Map(banks.map(bank => [bank.id, bank.logo]));
  return (bank: string): AdminDetailVisual => ({ kind: "bank", logo: logos.get(bank) || bankBrand(bank).logo || undefined });
}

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
    case "bankAccounts": {
      const accounts = await prisma.bankAccount.findMany({ ...pagination, where, orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: { id: true, name: true, bankSlug: true, balance: true, lastFourDigits: true, isDefault: true } });
      const visual = await bankVisuals(accounts.map(row => row.bankSlug));
      rows = accounts.map(row => ({ id: row.id, name: row.name, visual: visual(row.bankSlug), secondary: bankBrandLabel(row.bankSlug, "fa") + (row.lastFourDigits ? " · •••• " + row.lastFourDigits : ""),
        amount: row.balance.toString(), status: row.isDefault ? "پیش‌فرض" : undefined }));
      break;
    }
    case "transactions": {
      const [transactions, custom, expensePrefs, incomePrefs] = await Promise.all([
        prisma.transaction.findMany({ ...pagination, where, orderBy: [{ date: "desc" }, { id: "desc" }],
          select: { id: true, name: true, type: true, category: true, amount: true, jalaliYear: true, jalaliMonth: true, jalaliDay: true,
            loanPlanId: true, loanPaidAt: true, installmentPlanId: true, installmentPaidAt: true, provider: true, account: { select: { name: true } } } }),
        prisma.transactionCategory.findMany({ where, select: { id: true, name: true, icon: true, color: true } }),
        getCatalogPreferences("expenseCategory"), getCatalogPreferences("incomeCategory"),
      ]);
      const categories = new Map([...globalCategoryEntries("expense", expensePrefs), ...globalCategoryEntries("income", incomePrefs)]
        .map(item => [item.id, { name: item.fa, icon: item.icon, color: item.color }]));
      for (const item of custom) categories.set(item.id, item);
      const bankVisual = await bankVisuals(transactions.flatMap(row => row.loanPlanId && row.provider ? [row.provider] : []));
      rows = transactions.map(row => ({
        id: row.id, name: row.name,
        visual: row.loanPlanId && row.provider ? bankVisual(row.provider) : row.provider ? { kind: "provider", provider: row.provider } :
          { kind: "category", category: row.category, icon: categories.get(row.category)?.icon, color: categories.get(row.category)?.color },
        secondary: [categories.get(row.category)?.name ?? label(row.category), row.account?.name].filter(Boolean).join(" · "),
        amount: row.amount, date: jalali(row.jalaliYear, row.jalaliMonth, row.jalaliDay),
        status: row.loanPlanId ? (row.loanPaidAt ? "قسط وام پرداخت شده" : "قسط وام پرداخت نشده")
          : row.installmentPlanId ? (row.installmentPaidAt ? "قسط پرداخت شده" : "قسط پرداخت نشده") : label(row.type),
      }));
      break;
    }
    case "assets": {
      const assets = await prisma.asset.findMany({ ...recent, select: { id: true, name: true, type: true, quantity: true, buyPrice: true, manualValue: true } });
      const ids = [...new Set(assets.filter(row => row.type !== "cash").map(row => quoteIdForAsset(row.type)))];
      const marketItems = ids.length ? await prisma.marketItem.findMany({ where: { id: { in: ids } }, select: { id: true, logo: true } }) : [];
      // Include archived market IDs: the user's existing holdings retain their logos.
      const logos = new Map(marketItems.map(item => [item.id, item.logo]));
      rows = assets.map(row => ({ id: row.id, name: row.name, visual: { kind: "asset", type: row.type, logo: logos.get(quoteIdForAsset(row.type)) },
        secondary: `${row.type} · مقدار: ${row.quantity.toLocaleString("fa-IR")}`, amount: row.buyPrice ?? row.manualValue,
        status: row.buyPrice == null && row.manualValue == null ? "قیمت ثبت نشده" : "قیمت ثبت‌شده (نه ارزش روز)" }));
      break;
    }
    case "loanPlans": {
      const plans = await prisma.loanPlan.findMany({ ...recent, select: { id: true, bank: true, principal: true, months: true, monthlyPayment: true, startYear: true, startMonth: true, startDay: true,
        _count: { select: { transactions: { where: { loanPaidAt: { not: null } } } } } } });
      const visual = await bankVisuals(plans.map(row => row.bank));
      rows = plans.map(row => ({ id: row.id, name: bankBrandLabel(row.bank, "fa"), visual: visual(row.bank), secondary: `${row.months} ماه · قسط ${row.monthlyPayment.toLocaleString("fa-IR")} تومان`, amount: row.principal,
        date: jalali(row.startYear, row.startMonth, row.startDay), status: `${row._count.transactions} از ${row.months} قسط پرداخت شده` }));
      break;
    }
    case "installmentPlans":
      rows = (await prisma.installmentPlan.findMany({ ...recent, select: { id: true, name: true, totalAmount: true, provider: true, purchaseYear: true, purchaseMonth: true, purchaseDay: true } }))
        .map(row => ({ id: row.id, name: row.name, visual: { kind: "provider", provider: row.provider }, secondary: label(row.provider), amount: row.totalAmount, date: jalali(row.purchaseYear, row.purchaseMonth, row.purchaseDay) }));
      break;
    case "debts":
      rows = (await prisma.debt.findMany({ ...recent, select: { id: true, name: true, amount: true, kind: true, settledAt: true, jalaliYear: true, jalaliMonth: true, jalaliDay: true } }))
        .map(row => ({ id: row.id, name: row.name, visual: { kind: "debt" }, amount: row.amount, secondary: label(row.kind), date: jalali(row.jalaliYear, row.jalaliMonth, row.jalaliDay), status: row.settledAt ? "تسویه شده" : "تسویه نشده" }));
      break;
    case "transactionCategories":
      rows = (await prisma.transactionCategory.findMany({ ...recent, select: { id: true, name: true, type: true, icon: true, color: true } }))
        .map(row => ({ id: row.id, name: row.name, visual: { kind: "category", category: row.id, icon: row.icon, color: row.color }, secondary: label(row.type), status: row.icon }));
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


// Reset only normal users' passwords. Never expose stored hashes or audit the password.
export async function resetAdminUserPassword(actorId: string, id: string, password: unknown) {
  if (actorId === id || typeof password !== "string" || password.length < 12 || Buffer.byteLength(password, "utf8") > 72 || !password.trim()) return false;
  const user = await prisma.user.findUnique({ where: { id }, select: { isAdmin: true, email: true } });
  if (!user || user.isAdmin || user.email === DEMO_EMAIL) return false;
  const passwordHash = await hash(password, 12);
  return prisma.$transaction(async tx => {
    const updated = await tx.user.updateMany({ where: { id, isAdmin: false, email: { not: DEMO_EMAIL } },
      data: { passwordHash, sessionVersion: { increment: 1 } } });
    if (!updated.count) return false;
    await tx.adminAuditLog.create({ data: { actorId, action: "resetPassword", target: id } });
    return true;
  });
}
