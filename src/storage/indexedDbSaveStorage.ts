import { decodeSaveData, encodeSaveData, type SaveData } from '../domain/saveData';

export const DATABASE_NAME = 'digimon-adventure-saves';
const STORE_NAME = 'slots';

export type StoredSlot = { id: number; payload: string; updatedAt: number };

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB transaction failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB transaction aborted'));
  });
}

export function openSaveDatabase(factory: IDBFactory | undefined = globalThis.indexedDB): Promise<IDBDatabase> {
  if (!factory) return Promise.reject(new Error('IndexedDB unavailable'));
  return new Promise((resolve, reject) => {
    const request = factory.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'));
    request.onblocked = () => reject(new Error('IndexedDB upgrade blocked'));
  });
}

export async function putSaveSlot(database: IDBDatabase, id: number, save: SaveData): Promise<void> {
  if (!Number.isSafeInteger(id) || id < 1 || id > 3) throw new Error('Invalid slot ID');
  const payload = encodeSaveData(save);
  if (!decodeSaveData(JSON.parse(payload))) throw new Error('Invalid save data');
  const transaction = database.transaction(STORE_NAME, 'readwrite');
  const done = transactionDone(transaction);
  transaction.objectStore(STORE_NAME).put({ id, payload, updatedAt: Date.now() } satisfies StoredSlot);
  await done;
}

export async function getSaveSlot(database: IDBDatabase, id: number): Promise<SaveData | null> {
  if (!Number.isSafeInteger(id) || id < 1 || id > 3) throw new Error('Invalid slot ID');
  const transaction = database.transaction(STORE_NAME, 'readonly');
  const row = await requestResult(transaction.objectStore(STORE_NAME).get(id) as IDBRequest<StoredSlot | undefined>);
  if (!row) return null;
  try { return decodeSaveData(JSON.parse(row.payload)); }
  catch { return null; }
}

export async function listSaveSlots(database: IDBDatabase): Promise<StoredSlot[]> {
  const transaction = database.transaction(STORE_NAME, 'readonly');
  return requestResult(transaction.objectStore(STORE_NAME).getAll() as IDBRequest<StoredSlot[]>);
}

export async function deleteSaveSlot(database: IDBDatabase, id: number): Promise<void> {
  if (!Number.isSafeInteger(id) || id < 1 || id > 3) throw new Error('Invalid slot ID');
  const transaction = database.transaction(STORE_NAME, 'readwrite');
  const done = transactionDone(transaction);
  transaction.objectStore(STORE_NAME).delete(id);
  await done;
}
