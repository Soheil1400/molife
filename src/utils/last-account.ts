const KEY = "mm_last_account_id";

export function readLastAccountId() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function persistLastAccountId(accountId: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (accountId) window.localStorage.setItem(KEY, accountId);
    else window.localStorage.removeItem(KEY);
  } catch {
    // Ignore storage failures; the default account still works.
  }
}

export function pickDefaultAccountId(
  accounts: Array<{ id: string; isDefault: boolean }>,
  lastAccountId?: string | null,
) {
  if (lastAccountId && accounts.some((account) => account.id === lastAccountId)) return lastAccountId;
  return accounts.find((account) => account.isDefault)?.id ?? accounts[0]?.id ?? null;
}
