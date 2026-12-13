/**
 * IndexedDB Database Manager
 * فاکتورساز - مدیریت داده‌های محلی
 */

const DB_NAME = 'factorapp';
const DB_VERSION = 1;

let db = null;

/**
 * شماتیک دیتابیس
 */
const SCHEMA = {
  customers: {
    keyPath: 'id',
    indexes: [
      { name: 'phone', keyPath: 'phone', unique: false },
      { name: 'email', keyPath: 'email', unique: false }
    ]
  },
  products: {
    keyPath: 'id',
    indexes: [
      { name: 'name', keyPath: 'name', unique: false }
    ]
  },
  invoices: {
    keyPath: 'id',
    indexes: [
      { name: 'customerId', keyPath: 'customerId', unique: false },
      { name: 'date', keyPath: 'date', unique: false },
      { name: 'status', keyPath: 'status', unique: false }
    ]
  },
  invoice_items: {
    keyPath: 'id',
    indexes: [
      { name: 'invoiceId', keyPath: 'invoiceId', unique: false },
      { name: 'productId', keyPath: 'productId', unique: false }
    ]
  },
  settings: {
    keyPath: 'key',
    indexes: []
  }
};

/**
 * اتصال و راه‌اندازی دیتابیس
 */
export async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    
    request.onsuccess = () => {
      db = request.result;
      console.log('✓ IndexedDB متصل شد');
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      
      // ایجاد object stores
      for (const [storeName, config] of Object.entries(SCHEMA)) {
        if (!database.objectStoreNames.contains(storeName)) {
          const store = database.createObjectStore(storeName, { 
            keyPath: config.keyPath,
            autoIncrement: true 
          });

          // ایجاد indexes
          config.indexes.forEach(index => {
            store.createIndex(index.name, index.keyPath, { 
              unique: index.unique 
            });
          });

          console.log(`✓ Store "${storeName}" ایجاد شد`);
        }
      }
    };
  });
}

/**
 * بررسی اتصال دیتابیس
 */
function ensureDB() {
  if (!db) {
    throw new Error('دیتابیس متصل نشده است. initDB را صدا بزنید');
  }
}

/**
 * اضافه کردن/ویرایش رکورد
 */
export async function put(storeName, data) {
  ensureDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    
    // ایجاد timestamp‌ها
    const now = new Date().toISOString();
    if (!data.id) data.createdAt = now;
    data.updatedAt = now;

    const request = store.put(data);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/**
 * دریافت یک رکورد با ID
 */
export async function get(storeName, id) {
  ensureDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(id);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/**
 * دریافت تمام رکوردها
 */
export async function getAll(storeName) {
  ensureDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/**
 * جستجو در index
 */
export async function query(storeName, indexName, value) {
  ensureDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const index = store.index(indexName);
    const request = index.getAll(value);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/**
 * حذف رکورد
 */
export async function remove(storeName, id) {
  ensureDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(id);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/**
 * حذف تمام رکوردها (پاک کردن store)
 */
export async function clear(storeName) {
  ensureDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/**
 * Transaction برای چند operation
 */
export async function batch(operations) {
  ensureDB();
  
  return new Promise((resolve, reject) => {
    const stores = [...new Set(operations.map(op => op.store))];
    const transaction = db.transaction(stores, 'readwrite');

    let completed = 0;
    const results = [];

    operations.forEach((op, index) => {
      const store = transaction.objectStore(op.store);
      let request;

      switch (op.type) {
        case 'put':
          const now = new Date().toISOString();
          if (!op.data.id) op.data.createdAt = now;
          op.data.updatedAt = now;
          request = store.put(op.data);
          break;
        case 'delete':
          request = store.delete(op.id);
          break;
        case 'clear':
          request = store.clear();
          break;
      }

      request.onsuccess = () => {
        results[index] = request.result;
        completed++;
        if (completed === operations.length) {
          resolve(results);
        }
      };

      request.onerror = () => {
        reject(request.error);
      };
    });

    transaction.onerror = () => {
      reject(transaction.error);
    };
  });
}

/**
 * شمارش کل رکوردها
 */
export async function count(storeName) {
  ensureDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.count();

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/**
 * صادرات داده‌ها (پشتیبانی/بکاپ)
 */
export async function exportData() {
  ensureDB();
  
  const backup = {};
  
  for (const storeName of Object.keys(SCHEMA)) {
    backup[storeName] = await getAll(storeName);
  }
  
  return {
    version: DB_VERSION,
    exportDate: new Date().toISOString(),
    data: backup
  };
}

/**
 * درون‌ریزی داده‌ها (بازیافت بکاپ)
 */
export async function importData(backup) {
  ensureDB();
  
  if (backup.version !== DB_VERSION) {
    throw new Error('نسخه بکاپ مطابقت ندارد');
  }

  const operations = [];
  
  for (const [storeName, records] of Object.entries(backup.data)) {
    if (SCHEMA[storeName]) {
      operations.push({ type: 'clear', store: storeName });
      records.forEach(record => {
        operations.push({ type: 'put', store: storeName, data: record });
      });
    }
  }

  return batch(operations);
}

/**
 * حذف تمام داده‌ها
 */
export async function clearAll() {
  ensureDB();
  
  const operations = Object.keys(SCHEMA).map(storeName => ({
    type: 'clear',
    store: storeName
  }));

  return batch(operations);
}
