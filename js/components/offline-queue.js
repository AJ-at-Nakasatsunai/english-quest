/* ======================================================
   English Quest - components/offline-queue.js
   オフライン時の送信エラーデータを IndexedDB に保存・再送する
   ====================================================== */

const OfflineQueue = (() => {
  const DB_NAME = 'EnglishQuestDB';
  const STORE_NAME = 'audioTasks';
  const DB_VERSION = 1;
  let db = null;

  function initDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        console.warn('IndexedDB is not supported in this browser.');
        resolve(false);
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = (e) => {
        console.error('IndexedDB error:', e);
        resolve(false);
      };

      request.onsuccess = (e) => {
        db = e.target.result;
        _checkAndSync(); // 起動時に未送信データがあれば送信を試みる
        resolve(true);
      };

      request.onupgradeneeded = (e) => {
        const database = e.target.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
    });
  }

  function saveTask(payload) {
    return new Promise((resolve, reject) => {
      if (!db) {
        reject('DB not initialized');
        return;
      }
      
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.add(payload);

      request.onsuccess = () => resolve();
      request.onerror = (e) => reject(e.target.error);
    });
  }

  function getTasks() {
    return new Promise((resolve, reject) => {
      if (!db) {
        resolve([]);
        return;
      }
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = (e) => resolve(e.target.result);
      request.onerror = (e) => reject(e.target.error);
    });
  }

  function removeTask(id) {
    return new Promise((resolve, reject) => {
      if (!db) return resolve();
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = (e) => reject(e.target.error);
    });
  }

  async function _checkAndSync() {
    if (!navigator.onLine) return; // オフラインなら何もしない

    const apiUrl = typeof DataStore !== 'undefined' ? DataStore.getApiUrl() : '';
    if (!apiUrl) return;

    try {
      const tasks = await getTasks();
      if (tasks && tasks.length > 0) {
        console.log(`Attempting to sync ${tasks.length} offline tasks...`);
        
        for (const task of tasks) {
          try {
            const response = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: JSON.stringify(task)
            });
            const result = await response.json();
            
            if (result.success) {
              await removeTask(task.id);
              console.log(`Synced task ${task.id}`);
            }
          } catch (err) {
            console.error(`Failed to sync task ${task.id}`, err);
          }
        }
      }
    } catch (e) {
      console.error("Error during sync", e);
    }
  }

  // オンライン復帰時に自動同期
  window.addEventListener('online', _checkAndSync);

  // 初期化開始
  document.addEventListener('DOMContentLoaded', initDB);

  return { saveTask, getTasks, syncNow: _checkAndSync };
})();
