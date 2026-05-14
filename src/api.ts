import { localDb } from './services/localDb';

export const api = {
  // Sync all data initially
  syncAll: async () => {
    return localDb.syncAll();
  },

  // Generic CRUD
  getAll: async (type: string) => {
    return localDb.getAll(type);
  },

  create: async (type: string, item: any) => {
    return localDb.create(type, item);
  },

  update: async (type: string, id: string, item: any) => {
    return localDb.update(type, id, item);
  },

  delete: async (type: string, id: string) => {
    return localDb.delete(type, id);
  },
  
  // Specific for settings (singleton)
  updateSettings: async (settings: any) => {
    localDb.setKV('settings', settings);
    return settings;
  },

  // Authentication endpoints
  verifyPin: async (pin: string) => {
    const valid = await localDb.verifyPin(pin);
    return { valid };
  },

  setPin: async (pin: string) => {
    const success = await localDb.setPin(pin);
    return { success };
  },

  // Stats helper
  getStats: async () => {
    return localDb.getStats();
  }
};
