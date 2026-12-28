import { api } from "@/utils/client";
import { currentServerOwner, getOfflineStatus, offlineOwner, setConnection, markStorageError } from "./session";
import { deleteLocal, listLocal, writeLocal, writeLocalBatch } from "./store";

export type QueuedTransaction = {
  id: string;
  body: string;
  name: string;
  createdAt: number;
  status: "pending" | "rejected";
  error?: string;
};
type TransactionInput = { type: "income" | "expense" | "transfer"; name: string; amount: number; quantity?: number; category: string; year: number; month: number; day: number; accountId: string | null; toAccountId?: string | null };
const EMPTY: QueuedTransaction[] = [];
let entries = EMPTY;
let flush: Promise<number> | undefined;
const listeners = new Set<() => void>();
export const getQueue = () => entries;
export const getServerQueue = () => EMPTY;
export function subscribeQueue(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
const prefix = (owner: string) => `outbox:${owner}:`;
const key = (owner: string, id: string) => prefix(owner) + id;
async function readQueue(owner: string) {
  return (await listLocal<QueuedTransaction>(prefix(owner))).map(row => row.value).sort((a,b) => a.createdAt-b.createdAt || a.id.localeCompare(b.id));
}
export async function refreshQueue() {
  const owner = getOfflineStatus().owner;
  let next = EMPTY;
  if (owner) try { next = await readQueue(owner); } catch { /* storage disabled; normal online operation remains usable */ }
  if (owner === getOfflineStatus().owner) {
    entries = next;
    listeners.forEach(fn => fn());
  }
}
function notifyOtherTabs() {
  try { localStorage.setItem("molife-outbox-change", String(Date.now()) + Math.random()); } catch {}
}
async function runSync(owner: string) {
  let sent = 0;
  try {
    const pending = await readQueue(owner);
    if (!pending.length || pending[0].status === "rejected") return sent;
    if (await currentServerOwner(true) !== owner || owner !== offlineOwner()) return sent;
    setConnection(true);
    for (const entry of pending) {
      if (owner !== offlineOwner() || entry.status === "rejected") break;
      let response: Response;
      try {
        response = await fetch("/api/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Molife-Owner": owner, "X-Molife-Operation": entry.id },
          cache: "no-store",
          body: entry.body,
          signal: AbortSignal.timeout(15000),
        });
      } catch {
        setConnection(false);
        break;
      }
      if (response.ok) {
        if (response.headers.get("X-Molife-Operation") !== entry.id) break;
        // Delete only after the server's durable receipt was acknowledged.
        await deleteLocal(key(owner, entry.id));
        sent++;
      } else if (response.status === 401 || response.status === 403 || response.status >= 500 || response.status === 429) {
        // Reauthenticate or retry later; an ambiguous failure must retain the same operation ID.
        break;
      } else {
        const data = await response.json().catch(() => ({}));
        await writeLocal(key(owner, entry.id), { ...entry, status: "rejected", error: String(data.error ?? "invalid") } satisfies QueuedTransaction);
        break;
      }
    }
  } catch {
    // Includes local storage failures; leave entries intact for a safe retry.
  } finally {
    await refreshQueue();
    notifyOtherTabs();
  }
  return sent;
}
export async function syncOfflineTransactions() {
  const owner = offlineOwner();
  if (!owner || typeof navigator === "undefined" || !navigator.onLine) return 0;
  flush ??= runSync(owner).finally(() => { flush = undefined; });
  return flush;
}
export async function pendingTransactions(owner = getOfflineStatus().owner) {
  if (!owner) return 0;
  return (await readQueue(owner)).length;
}
export async function discardRejected(id: string) {
  const owner = offlineOwner();
  if (!owner) return;
  const entry = (await readQueue(owner)).find(row => row.id === id);
  if (entry?.status !== "rejected") return;
  await deleteLocal(key(owner, id));
  await refreshQueue();
  notifyOtherTabs();
}
export async function retryRejected(id: string) {
  const owner = offlineOwner();
  if (!owner) return;
  const entry = (await readQueue(owner)).find(row => row.id === id);
  if (entry?.status !== "rejected") return;
  await writeLocal(key(owner, id), { ...entry, status: "pending", error: undefined });
  await refreshQueue();
  notifyOtherTabs();
}
export async function submitRecordedTransactions(inputs: TransactionInput[]) {
  const owner = offlineOwner();
  const bodies = inputs.map(input => JSON.stringify({ ...input, accountId: input.accountId ?? null }));
  if (!owner) {
    for (const body of bodies) await api("/api/transactions", { method: "POST", body });
    return { queued: false, confirmed: inputs.length };
  }
  const createdAt = Date.now();
  const batch = inputs.map((input, index): QueuedTransaction => ({
    id: crypto.randomUUID(), body: bodies[index], name: input.name, createdAt: createdAt + index, status: "pending",
  }));
  try { await writeLocalBatch(batch.map(value => ({ key: key(owner, value.id), value }))); }
  catch (error) { markStorageError(); throw error; }
  await refreshQueue();
  notifyOtherTabs();
  if (typeof navigator !== "undefined" && navigator.onLine && getOfflineStatus().online) await syncOfflineTransactions();
  try {
    const pending = new Set((await readQueue(owner)).map(row => row.id));
    const confirmed = batch.filter(row => !pending.has(row.id)).length;
    return { queued: confirmed < batch.length, confirmed };
  } catch {
    // Once the batch was durably stored, never invite a duplicate manual submission.
    markStorageError();
    return { queued: true, confirmed: 0 };
  }
}
export function submitRecordedTransaction(input: TransactionInput) {
  return submitRecordedTransactions([input]);
}
