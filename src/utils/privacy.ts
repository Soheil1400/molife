export const PRIVACY_STORAGE_KEY = "mm_hide_balances";

export function readHideBalances() {
  try {
    return localStorage.getItem(PRIVACY_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function persistHideBalances(hidden: boolean) {
  try {
    localStorage.setItem(PRIVACY_STORAGE_KEY, hidden ? "1" : "0");
  } catch {
    /* ignore quota / private mode */
  }
}
