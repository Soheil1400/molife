export const CATALOG_SCOPES = [
  "marketCategory", "marketItem", "bank", "loanOffer", "collateralCategory", "collateralOffer",
  "expenseCategory", "incomeCategory",
] as const;
export type CatalogScope = (typeof CATALOG_SCOPES)[number];
export type CatalogState = "visible" | "hidden" | "archived";
export type CatalogPreference = { itemId: string; state: string; sortOrder: number | null; metadata?: unknown };
export type CatalogEntry = {
  id: string;
  fa: string;
  en: string;
  group?: string;
  logo?: string | null;
  icon?: string;
  color?: string;
  detail?: string;
};
export type ManagedCatalogEntry = CatalogEntry & { state: CatalogState; sortOrder: number; parentHidden?: boolean };
export type AdminUser = {
  id: string; name: string; lastName: string | null; email: string;
  isAdmin: boolean; disabledAt: string | null; createdAt: string;
  _count: { transactions: number; assets: number; bankAccounts: number; loanPlans: number; installmentPlans: number; debts: number; transactionCategories: number };
};
export const USER_SECTIONS = ["bankAccounts", "transactions", "assets", "loanPlans", "installmentPlans", "debts", "transactionCategories"] as const;
export type UserSection = (typeof USER_SECTIONS)[number];
export type AdminUserDetails = AdminUser & { job: string | null; age: number | null; goalTitle: string | null; goalAmount: number | null };
export type AdminDetailRow = { id: string; name: string; secondary: string; amount?: string | number | null; date?: string; status?: string };
export type AdminOverview = { users: number; activeUsers: number; suspendedUsers: number; transactions: number; bankAccounts: number; assets: number; loans: number; markets: number; audit: AdminAuditEntry[] };
export type AdminAuditEntry = { id: string; actorId: string; action: string; target: string; createdAt: string };
export type AdminPage<T> = { rows: T[]; count: number };
