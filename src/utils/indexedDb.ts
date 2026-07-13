// IndexedDB utility for offline caching of SATRIA Digital Archives
const DB_NAME = 'SatriaOfflineCache';
const DB_VERSION = 1;
const STORE_NAME = 'archives';

export interface CachedArchive {
  id: string;
  title: string;
  description: string;
  category: 'Surat Litmas' | 'Pendampingan Hukum';
  uploadedBy: string;
  uploadedAt: string;
  fileSize: string;
  downloadUrl?: string;
  tags?: string[];
}

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onerror = (event) => {
      reject((event.target as IDBOpenDBRequest).error);
    };
  });
}

// Save all loaded archives to IndexedDB
export async function saveArchivesToCache(archives: CachedArchive[]): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    // Clear old records to keep cache perfectly synchronized
    await new Promise<void>((resolve, reject) => {
      const clearReq = store.clear();
      clearReq.onsuccess = () => resolve();
      clearReq.onerror = () => reject(clearReq.error);
    });

    // Save each archive record
    for (const archive of archives) {
      store.put(archive);
    }

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch (err) {
    console.error('Failed to save archives to IndexedDB offline cache:', err);
  }
}

// Get all cached archives from IndexedDB
export async function getCachedArchives(): Promise<CachedArchive[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        db.close();
        resolve(request.result as CachedArchive[]);
      };

      request.onerror = () => {
        db.close();
        reject(request.error);
      };
    });
  } catch (err) {
    console.error('Failed to retrieve archives from IndexedDB:', err);
    return [];
  }
}
