/** Private, device-local storage. The worker shares only the active-session marker. */
const DB = "molife-offline-v1";
const STORE = "records";
type Row<T = unknown> = { key: string; value: T };
let connection: Promise<IDBDatabase> | undefined;

function openDatabase() {
  if (!connection) {
    connection = new Promise<IDBDatabase>((resolve, reject) => {
      if (typeof indexedDB === "undefined") { reject(new Error("offline_storage_unavailable")); return; }
      const request = indexedDB.open(DB, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: "key" });
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); connection = undefined; };
        resolve(db);
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("offline_storage_unavailable"));
    }).catch(error => { connection = undefined; throw error; });
  }
  return connection;
}

async function transaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = run(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = () => reject(tx.error ?? request.error);
    tx.onabort = () => reject(tx.error ?? new Error("offline_storage_failed"));
  });
}

export async function readLocal<T>(key: string): Promise<T | undefined> {
  const row: Row<T> | undefined = await transaction("readonly", store => store.get(key));
  return row?.value;
}
export async function writeLocal<T>(key: string, value: T) {
  await transaction("readwrite", store => store.put({ key, value }));
}
export async function deleteLocal(key: string) {
  await transaction("readwrite", store => store.delete(key));
}
export async function listLocal<T>(prefix: string): Promise<Row<T>[]> {
  return transaction("readonly", store => store.getAll(IDBKeyRange.bound(prefix, prefix + "\uffff")));
}
export async function clearLocalPrefix(prefix: string) {
  await transaction("readwrite", store => store.delete(IDBKeyRange.bound(prefix, prefix + "\uffff")));
}
export async function writeLocalBatch<T>(rows: Row<T>[]) {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("offline_storage_failed"));
    const store = tx.objectStore(STORE);
    for (const row of rows) store.put(row);
  });
}
