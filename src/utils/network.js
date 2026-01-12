// Online/Offline detection and sync utilities

import { dbOperations, syncQueue } from './db';

class NetworkManager {
  constructor() {
    this.isOnline = navigator.onLine;
    this.listeners = [];
    this.setupListeners();
  }

  setupListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.notifyListeners(true);
      this.triggerSync();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.notifyListeners(false);
    });
  }

  addListener(callback) {
    this.listeners.push(callback);
  }

  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  notifyListeners(isOnline) {
    this.listeners.forEach(listener => listener(isOnline));
  }

  async triggerSync() {
    if (!this.isOnline) return;

    console.log('Network is online, triggering sync...');
    
    try {
      // Get all items from sync queue
      const queueItems = await syncQueue.getAll();
      
      for (const item of queueItems) {
        try {
          // Simulate API call - In production, replace with actual API calls
          await this.mockApiCall(item);
          
          // Remove from queue after successful sync
          await syncQueue.remove(item.id);
          
          // Mark original item as synced
          if (item.originalId) {
            const data = await dbOperations.getById(item.type, item.originalId);
            if (data) {
              await dbOperations.update(item.type, { ...data, synced: true });
            }
          }
        } catch (error) {
          console.error('Error syncing item:', error);
          // Could implement retry logic here
        }
      }
      
      console.log('Sync completed successfully');
      return true;
    } catch (error) {
      console.error('Sync failed:', error);
      return false;
    }
  }

  // Mock API call - replace with actual API implementation
  async mockApiCall(item) {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('Synced:', item);
        resolve({ success: true });
      }, 500);
    });
  }

  getStatus() {
    return this.isOnline;
  }
}

export const networkManager = new NetworkManager();

// Export helper functions
export const isOnline = () => networkManager.getStatus();

export const addNetworkListener = (callback) => networkManager.addListener(callback);

export const removeNetworkListener = (callback) => networkManager.removeListener(callback);

export const syncData = () => networkManager.triggerSync();
