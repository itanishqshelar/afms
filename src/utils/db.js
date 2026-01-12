// Database utility using IndexedDB for offline storage
import { openDB } from 'idb';

const DB_NAME = 'construction-field-db';
const DB_VERSION = 1;

// Initialize IndexedDB
export const initDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Attendance store
      if (!db.objectStoreNames.contains('attendance')) {
        const attendanceStore = db.createObjectStore('attendance', { keyPath: 'id', autoIncrement: true });
        attendanceStore.createIndex('userId', 'userId');
        attendanceStore.createIndex('synced', 'synced');
        attendanceStore.createIndex('timestamp', 'timestamp');
      }

      // DPR (Daily Progress Report) store
      if (!db.objectStoreNames.contains('dpr')) {
        const dprStore = db.createObjectStore('dpr', { keyPath: 'id', autoIncrement: true });
        dprStore.createIndex('projectId', 'projectId');
        dprStore.createIndex('synced', 'synced');
        dprStore.createIndex('date', 'date');
      }

      // Material Requests store
      if (!db.objectStoreNames.contains('materialRequests')) {
        const materialStore = db.createObjectStore('materialRequests', { keyPath: 'id', autoIncrement: true });
        materialStore.createIndex('status', 'status');
        materialStore.createIndex('synced', 'synced');
        materialStore.createIndex('requestedBy', 'requestedBy');
      }

      // Sync Queue store
      if (!db.objectStoreNames.contains('syncQueue')) {
        const syncStore = db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
        syncStore.createIndex('type', 'type');
        syncStore.createIndex('timestamp', 'timestamp');
      }
    }
  });
};

// Generic CRUD operations
export const dbOperations = {
  // Add item to store
  async add(storeName, data) {
    const db = await initDB();
    return db.add(storeName, { ...data, synced: false, createdAt: new Date().toISOString() });
  },

  // Get all items from store
  async getAll(storeName) {
    const db = await initDB();
    return db.getAll(storeName);
  },

  // Get item by ID
  async getById(storeName, id) {
    const db = await initDB();
    return db.get(storeName, id);
  },

  // Get items by index
  async getByIndex(storeName, indexName, value) {
    const db = await initDB();
    return db.getAllFromIndex(storeName, indexName, value);
  },

  // Update item
  async update(storeName, data) {
    const db = await initDB();
    return db.put(storeName, { ...data, updatedAt: new Date().toISOString() });
  },

  // Delete item
  async delete(storeName, id) {
    const db = await initDB();
    return db.delete(storeName, id);
  },

  // Clear all items from store
  async clear(storeName) {
    const db = await initDB();
    return db.clear(storeName);
  },

  // Get unsynced items
  async getUnsynced(storeName) {
    const db = await initDB();
    const items = await db.getAllFromIndex(storeName, 'synced', false);
    return items;
  }
};

// Sync queue management
export const syncQueue = {
  async add(type, data, operation = 'create') {
    return dbOperations.add('syncQueue', {
      type,
      data,
      operation,
      timestamp: new Date().toISOString(),
      retries: 0
    });
  },

  async getAll() {
    return dbOperations.getAll('syncQueue');
  },

  async remove(id) {
    return dbOperations.delete('syncQueue', id);
  },

  async clear() {
    return dbOperations.clear('syncQueue');
  }
};
