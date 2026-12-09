import { CustomTemplate, PostDesignState, SavedProject, StoredAsset } from '@/types/studio';

const DB_NAME = 'obyakto_studio_db';
const DB_VERSION = 1;

const STORES = {
  PROJECTS: 'projects',
  CUSTOM_TEMPLATES: 'customTemplates',
  ASSETS: 'assets',
  DRAFT: 'draft',
} as const;

export class StorageError extends Error {
  code: 'QUOTA' | 'UNAVAILABLE' | 'UNKNOWN';
  constructor(message: string, code: 'QUOTA' | 'UNAVAILABLE' | 'UNKNOWN' = 'UNKNOWN') {
    super(message);
    this.code = code;
  }
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.reject(new StorageError('এই ব্রাউজারে অফলাইন স্টোরেজ সাপোর্ট করে না।', 'UNAVAILABLE'));
  }

  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORES.PROJECTS)) {
          const store = db.createObjectStore(STORES.PROJECTS, { keyPath: 'id' });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORES.CUSTOM_TEMPLATES)) {
          const store = db.createObjectStore(STORES.CUSTOM_TEMPLATES, { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORES.ASSETS)) {
          db.createObjectStore(STORES.ASSETS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.DRAFT)) {
          db.createObjectStore(STORES.DRAFT, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        dbPromise = null;
        reject(new StorageError('লোকাল ডেটাবেস খোলা যায়নি।', 'UNAVAILABLE'));
      };
    } catch {
      dbPromise = null;
      reject(new StorageError('লোকাল ডেটাবেস চালু করা যায়নি।', 'UNAVAILABLE'));
    }
  });

  return dbPromise;
}

function handleIdbError(err: unknown): StorageError {
  if (err instanceof StorageError) return err;
  const domErr = err as { name?: string; message?: string };
  if (domErr?.name === 'QuotaExceededError') {
    return new StorageError(
      'ডিভাইসের স্টোরেজ পূর্ণ হয়ে গেছে। পুরনো প্রজেক্ট বা ছবি মুছে আবার চেষ্টা করুন।',
      'QUOTA'
    );
  }
  return new StorageError('ডেটা সংরক্ষণে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।', 'UNKNOWN');
}

async function runTx<T>(
  storeName: string,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const req = fn(store);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(handleIdbError(req.error));
      tx.onabort = () => reject(handleIdbError(tx.error));
    } catch (err) {
      reject(handleIdbError(err));
    }
  });
}

// Projects
export async function getAllProjects(): Promise<SavedProject[]> {
  try {
    const items = await runTx<SavedProject[]>(STORES.PROJECTS, 'readonly', (s) => s.getAll());
    return (items || []).sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export async function saveProject(project: SavedProject): Promise<void> {
  await runTx(STORES.PROJECTS, 'readwrite', (s) => s.put(project));
}

export async function deleteProject(id: string): Promise<void> {
  await runTx(STORES.PROJECTS, 'readwrite', (s) => s.delete(id));
}

// Custom Templates
export async function getAllCustomTemplates(): Promise<CustomTemplate[]> {
  try {
    const items = await runTx<CustomTemplate[]>(STORES.CUSTOM_TEMPLATES, 'readonly', (s) => s.getAll());
    return (items || []).sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export async function saveCustomTemplate(template: CustomTemplate): Promise<void> {
  await runTx(STORES.CUSTOM_TEMPLATES, 'readwrite', (s) => s.put(template));
}

export async function deleteCustomTemplate(id: string): Promise<void> {
  await runTx(STORES.CUSTOM_TEMPLATES, 'readwrite', (s) => s.delete(id));
}

// Uploaded Assets (background images & custom stickers)
export async function getAllAssets(): Promise<StoredAsset[]> {
  try {
    const items = await runTx<StoredAsset[]>(STORES.ASSETS, 'readonly', (s) => s.getAll());
    return (items || []).sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export async function getAssetById(id: string): Promise<StoredAsset | undefined> {
  try {
    return await runTx<StoredAsset | undefined>(STORES.ASSETS, 'readonly', (s) => s.get(id));
  } catch {
    return undefined;
  }
}

export async function saveAsset(asset: StoredAsset): Promise<void> {
  await runTx(STORES.ASSETS, 'readwrite', (s) => s.put(asset));
}

export async function deleteAsset(id: string): Promise<void> {
  await runTx(STORES.ASSETS, 'readwrite', (s) => s.delete(id));
}

// Autosaved Draft
interface DraftRecord {
  id: 'current';
  projectId: string | null;
  projectName: string;
  state: PostDesignState;
  updatedAt: number;
}

export async function saveDraft(draft: Omit<DraftRecord, 'id'>): Promise<void> {
  try {
    await runTx(STORES.DRAFT, 'readwrite', (s) =>
      s.put({
        id: 'current',
        ...draft,
      })
    );
  } catch {
    // Draft autosave shouldn't block UI
  }
}

export async function loadDraft(): Promise<DraftRecord | null> {
  try {
    const record = await runTx<DraftRecord | undefined>(STORES.DRAFT, 'readonly', (s) =>
      s.get('current')
    );
    return record || null;
  } catch {
    return null;
  }
}

export async function clearDraft(): Promise<void> {
  try {
    await runTx(STORES.DRAFT, 'readwrite', (s) => s.delete('current'));
  } catch {
    // Ignore
  }
}

// Clear all local data
export async function clearAllStudioData(): Promise<void> {
  const db = await openDatabase();
  const storeNames = [STORES.PROJECTS, STORES.CUSTOM_TEMPLATES, STORES.ASSETS, STORES.DRAFT];
  await Promise.all(
    storeNames.map(
      (name) =>
        new Promise<void>((resolve, reject) => {
          const tx = db.transaction(name, 'readwrite');
          const req = tx.objectStore(name).clear();
          req.onsuccess = () => resolve();
          req.onerror = () => reject(handleIdbError(req.error));
        })
    )
  );
}
