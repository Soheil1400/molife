import { clearLocalPrefix, deleteLocal, readLocal, writeLocal, writeLocalBatch } from "./store";

export const OFFLINE_MAX_AGE = 7 * 24 * 60 * 60_000;
export type OfflineIdentity = { owner: string; verifiedAt: number; enabled: boolean };
export type OfflineStatus = { owner: string | null; enabled: boolean; online: boolean; ready: boolean; missing: boolean; cached: boolean; storageError: boolean };
const initial: OfflineStatus = { owner: null, enabled: false, online: true, ready: false, missing: false, cached: false, storageError: false };
let state = initial;
let identity: OfflineIdentity | undefined;
let initialization: Promise<boolean> | undefined;
const listeners = new Set<() => void>();
export const getOfflineStatus = () => state;
export const getServerOfflineStatus = () => initial;
export function subscribeOffline(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function publish(patch: Partial<OfflineStatus>) {
  if (Object.entries(patch).every(([key, value]) => state[key as keyof OfflineStatus] === value)) return;
  state = { ...state, ...patch };
  listeners.forEach(fn => fn());
}
export function offlineOwner() {
  return identity?.enabled && Date.now() - identity.verifiedAt <= OFFLINE_MAX_AGE ? identity.owner : null;
}
export function setConnection(online: boolean) {
  publish({ online });
}
export function markCachedSnapshot() { publish({ cached: true }); }
export function markMissingSnapshot() { publish({ missing: true }); }
export function clearSnapshotWarnings() { publish({ cached: false, missing: false }); }
export function markStorageError() { publish({ storageError: true }); }

export async function currentServerOwner(requireOfflineProtocol = false): Promise<string | null> {
  const response = await fetch("/api/auth/me", { cache: "no-store", signal: AbortSignal.timeout(6000) });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("offline_session_unavailable");
  const data = await response.json();
  if (requireOfflineProtocol && data.offlineProtocol !== 1) throw new Error("offline_protocol_unavailable");
  return typeof data.user?.userId === "string" ? data.user.userId : null;
}

async function clearPrivateSnapshots(owner: string) {
  await Promise.all([clearLocalPrefix(`read:${owner}:`), clearLocalPrefix(`quote:${owner}:`)]).catch(() => markStorageError());
  if (typeof caches !== "undefined") {
    await Promise.all((await caches.keys()).filter(key => key.startsWith("molife-pages-") && key.endsWith(`:${owner}`)).map(key => caches.delete(key))).catch(() => {});
  }
}

async function loadIdentity(): Promise<boolean> {
  let saved: OfflineIdentity | undefined;
  try { saved = await readLocal<OfflineIdentity>("active"); } catch { markStorageError(); }
  try {
    if (typeof navigator !== "undefined" && !navigator.onLine) throw new Error("offline");
    const owner = await currentServerOwner();
    if (!owner) {
      await endOfflineSession(false);
      return false;
    }
    if (saved && saved.owner !== owner) await clearPrivateSnapshots(saved.owner);
    let enabled = false;
    try {
      enabled = Boolean(await readLocal<boolean>(`enabled:${owner}`));
      identity = { owner, enabled, verifiedAt: Date.now() };
      await writeLocal("active", identity);
      try { localStorage.removeItem("molife-offline-revoked"); } catch {}
    } catch { markStorageError(); identity = { owner, enabled: false, verifiedAt: Date.now() }; }
    publish({ owner, enabled: identity.enabled, online: true, ready: true, missing: false, cached: false });
    return true;
  } catch {
    // The local grant is usable only after explicit opt-in and within its lifetime.
    let revoked = true;
    try { revoked = localStorage.getItem("molife-offline-revoked") === "1"; } catch {}
    if (!revoked && saved?.enabled && Date.now() - saved.verifiedAt <= OFFLINE_MAX_AGE && !state.storageError) {
      identity = saved;
      publish({ owner: saved.owner, enabled: true, online: false, ready: true });
      return true;
    }
    identity = undefined;
    publish({ owner: null, enabled: false, online: false, ready: true });
    return false;
  }
}
export function prepareOfflineSession() {
  initialization ??= loadIdentity().finally(() => { initialization = undefined; });
  return initialization;
}

export async function setOfflineEnabled(enabled: boolean) {
  if (!identity || !state.online || state.storageError) throw new Error("offline_storage_unavailable");
  const owner = await currentServerOwner(enabled);
  if (owner !== identity.owner) throw new Error("offline_account_changed");
  const next = { owner, enabled, verifiedAt: Date.now() };
  await writeLocalBatch<OfflineIdentity | boolean>([{ key: `enabled:${owner}`, value: enabled }, { key: "active", value: next }]);
  identity = next;
  try { localStorage.removeItem("molife-offline-revoked"); } catch {}
  if (!enabled) await clearPrivateSnapshots(owner);
  publish({ enabled, missing: false, cached: false });
  try { localStorage.setItem("molife-offline-setting", String(Date.now()) + Math.random()); } catch {}
}

/** Logout / auth switch must invalidate local data before a different account opens. */
export async function endOfflineSession(explicit: boolean) {
  try { localStorage.setItem("molife-offline-revoked", "1"); } catch {}
  const saved = identity ?? await readLocal<OfflineIdentity>("active").catch(() => undefined);
  identity = undefined;
  publish({ owner: null, enabled: false, ready: false, missing: false, cached: false });
  await deleteLocal("active").catch(() => {});
  if (saved) {
    await clearPrivateSnapshots(saved.owner);
    if (explicit) await deleteLocal(`enabled:${saved.owner}`).catch(() => {});
  }
  // Other tabs must clear their in-memory query data, too.
  try { localStorage.setItem("molife-auth-change", String(Date.now()) + Math.random()); } catch {}
}
