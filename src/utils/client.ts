import { loadQuotes, loadSnapshot, quoteIds, saveQuotes, saveSnapshot, snapshotKey } from "@/utils/offline/cache";
import { endOfflineSession, getOfflineStatus, markCachedSnapshot, markMissingSnapshot, markStorageError, offlineOwner, prepareOfflineSession, setConnection } from "@/utils/offline/session";

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  if (typeof window !== "undefined" && !getOfflineStatus().ready && !url.startsWith("/api/auth")) {
    await prepareOfflineSession();
  }
  const method = (init?.method ?? "GET").toUpperCase();
  const key = snapshotKey(url, method);
  const ids = quoteIds(url, method, init?.body);
  const owner = offlineOwner();
  const cacheable = owner && (key !== null || ids !== null);
  const readOnly = method === "GET" || ids !== null || url === "/api/markets/ranking";
  if (!readOnly && (!getOfflineStatus().online || (typeof navigator !== "undefined" && !navigator.onLine))) {
    throw new Error("offline_requires_connection");
  }
  async function fallback(error: unknown, disconnected = true): Promise<T> {
    if (init?.signal?.aborted) throw error;
    if (disconnected) setConnection(false);
    if (cacheable && owner === offlineOwner()) {
      try {
        const data = key !== null ? await loadSnapshot(owner, key) : await loadQuotes(owner, ids!);
        if (owner === offlineOwner() && data !== undefined) { markCachedSnapshot(); return data as T; }
      } catch { markStorageError(); }
    }
    if (readOnly) markMissingSnapshot();
    throw error;
  }

  if (readOnly && typeof navigator !== "undefined" && !navigator.onLine) {
    return fallback(new Error("offline_connection"));
  }
  let response: Response;
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  headers.set("Cache-Control", "no-cache");
  if (cacheable) headers.set("X-Molife-Owner", owner);
  try {
    response = await fetch(url, { ...init, cache: "no-store", headers });
  } catch (error) {
    return fallback(error);
  }
  if (response.status === 401) {
    await endOfflineSession(false);
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  if ([502, 503, 504].includes(response.status) && readOnly) return fallback(new Error("offline_connection"), false);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "request_failed");
  if (cacheable && owner !== offlineOwner()) throw new Error("offline_account_changed");
  setConnection(true);
  if (cacheable && owner === offlineOwner()) {
    try {
      if (key !== null) await saveSnapshot(owner, key, data);
      // Assets responses also contain quotes; reuse those for offline market views.
      if (Array.isArray(data.quotes)) await saveQuotes(owner, data.quotes);
    } catch { markStorageError(); }
  }
  return data as T;
}
