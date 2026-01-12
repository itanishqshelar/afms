// Local Storage utility functions for simple data persistence

const STORAGE_KEYS = {
  USER: 'cfms_user',
  AUTH_TOKEN: 'cfms_auth_token',
  THEME: 'cfms_theme',
  SETTINGS: 'cfms_settings',
  OFFLINE_DATA: 'cfms_offline_data'
};

export const storage = {
  // Get item from localStorage
  get(key) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  },

  // Set item in localStorage
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Error writing to localStorage:', error);
      return false;
    }
  },

  // Remove item from localStorage
  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error removing from localStorage:', error);
      return false;
    }
  },

  // Clear all localStorage
  clear() {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  },

  // User authentication methods
  getUser() {
    return this.get(STORAGE_KEYS.USER);
  },

  setUser(user) {
    return this.set(STORAGE_KEYS.USER, user);
  },

  removeUser() {
    this.remove(STORAGE_KEYS.USER);
    this.remove(STORAGE_KEYS.AUTH_TOKEN);
  },

  getToken() {
    return this.get(STORAGE_KEYS.AUTH_TOKEN);
  },

  setToken(token) {
    return this.set(STORAGE_KEYS.AUTH_TOKEN, token);
  },

  // Settings methods
  getSettings() {
    return this.get(STORAGE_KEYS.SETTINGS) || {};
  },

  setSettings(settings) {
    return this.set(STORAGE_KEYS.SETTINGS, settings);
  },

  // Offline data methods
  getOfflineData(key) {
    const offlineData = this.get(STORAGE_KEYS.OFFLINE_DATA) || {};
    return offlineData[key] || [];
  },

  setOfflineData(key, data) {
    const offlineData = this.get(STORAGE_KEYS.OFFLINE_DATA) || {};
    offlineData[key] = data;
    return this.set(STORAGE_KEYS.OFFLINE_DATA, offlineData);
  },

  addOfflineItem(key, item) {
    const items = this.getOfflineData(key);
    items.push({ ...item, _offlineId: Date.now(), _timestamp: new Date().toISOString() });
    return this.setOfflineData(key, items);
  },

  clearOfflineData(key) {
    const offlineData = this.get(STORAGE_KEYS.OFFLINE_DATA) || {};
    delete offlineData[key];
    return this.set(STORAGE_KEYS.OFFLINE_DATA, offlineData);
  }
};

export { STORAGE_KEYS };
