import { getCatalogPreferences } from "@/server/catalog-preferences";
import { visibleCatalog } from "@/utils/catalog-preferences";
import { Prisma } from "@/generated/prisma/client";
import { TRANSACTION_CATEGORY_COLORS, TRANSACTION_CATEGORY_ICONS } from "@/model/transaction-category";
import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { transactionCategorySelect } from "@/server/transaction-categories";
import { globalCategoryEntries, normalizedCategoryName } from "@/server/global-transaction-categories";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const categories = await prisma.transactionCategory.findMany({
    where: { userId: user.userId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: transactionCategorySelect,
  });
  const [expensePrefs, incomePrefs] = await Promise.all([
    getCatalogPreferences("expenseCategory"), getCatalogPreferences("incomeCategory"),
  ]);
  const expense = globalCategoryEntries("expense", expensePrefs);
  const income = globalCategoryEntries("income", incomePrefs);
  const builtIn = {
    expense: visibleCatalog(expense, item => item.id, expensePrefs).map(item => item.id),
    income: visibleCatalog(income, item => item.id, incomePrefs).map(item => item.id),
  };
  const global = [...expense.filter(item => item.overridden).map(item => ({ ...item, type: "expense" })),
    ...income.filter(item => item.overridden).map(item => ({ ...item, type: "income" }))];
  return Response.json({ categories, builtIn, global }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const { type, color, icon } = body ?? {};
  const name = typeof body?.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
  const normalizedName = normalizedCategoryName(name);
  if (
    (type !== "expense" && type !== "income") ||
    !normalizedName || name.length > 40 ||
    !TRANSACTION_CATEGORY_COLORS.some(([value]) => value === color) ||
    !TRANSACTION_CATEGORY_ICONS.some(([value]) => value === icon)
  ) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const preferences = await getCatalogPreferences(type === "expense" ? "expenseCategory" : "incomeCategory");
  const duplicatesBuiltIn = globalCategoryEntries(type, preferences).some(item =>
    [item.fa, item.en].some(label => normalizedCategoryName(label) === normalizedName));
  if (duplicatesBuiltIn) return Response.json({ error: "duplicateCategory" }, { status: 409 });

  try {
    const category = await prisma.transactionCategory.create({
      data: { userId: user.userId, type, name, normalizedName, color, icon },
      select: transactionCategorySelect,
    });
    return Response.json({ category }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "duplicateCategory" }, { status: 409 });
    }
    throw error;
  }
}
