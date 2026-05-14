import bcrypt from 'bcryptjs';

const STORAGE_KEY_PREFIX = 'focusflow_';

export const localDb = {
  // Generic CRUD
  getAll: (type: string): any[] => {
    const data = localStorage.getItem(`${STORAGE_KEY_PREFIX}${type}`);
    return data ? JSON.parse(data) : [];
  },

  getItem: (type: string, id: string): any => {
    const items = localDb.getAll(type);
    return items.find(item => item.id === id);
  },

  create: (type: string, item: any): any => {
    const items = localDb.getAll(type);
    const newItem = { ...item };
    if (!newItem.id) {
      newItem.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    }
    items.push(newItem);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${type}`, JSON.stringify(items));
    return newItem;
  },

  update: (type: string, id: string, item: any): any => {
    let items = localDb.getAll(type);
    const index = items.findIndex(i => i.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...item, id };
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${type}`, JSON.stringify(items));
      return items[index];
    }
    // If not found, create (upsert behavior like the server)
    return localDb.create(type, { ...item, id });
  },

  delete: (type: string, id: string): boolean => {
    let items = localDb.getAll(type);
    const newItems = items.filter(i => i.id !== id);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${type}`, JSON.stringify(newItems));
    return true;
  },

  // Key-Value Store (for settings)
  getKV: (key: string): any => {
    const data = localStorage.getItem(`${STORAGE_KEY_PREFIX}kv_${key}`);
    return data ? JSON.parse(data) : null;
  },

  setKV: (key: string, value: any): void => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}kv_${key}`, JSON.stringify(value));
  },

  // Specialized Auth
  verifyPin: async (pin: string): Promise<boolean> => {
    const settings = localDb.getKV('settings');
    if (!settings || !settings.hashedPin) return false;
    return bcrypt.compare(pin, settings.hashedPin);
  },

  setPin: async (pin: string): Promise<boolean> => {
    try {
      const hashedPin = await bcrypt.hash(pin, 10);
      const settings = localDb.getKV('settings') || {};
      settings.hashedPin = hashedPin;
      settings.appLock = true;
      localDb.setKV('settings', settings);
      return true;
    } catch (err) {
      console.error('PIN setup error:', err);
      return false;
    }
  },

  // Sync all (mimics server endpoint)
  syncAll: (): any => {
    const types = ['tasks', 'goals', 'habits', 'notes', 'reviews', 'categories', 'templates'];
    const result: any = {};
    types.forEach(type => {
      result[type] = localDb.getAll(type);
    });
    result.settings = localDb.getKV('settings');
    return result;
  },

  // Stats (mimics server endpoint)
  getStats: (): any => {
    const tasks = localDb.getAll('tasks');
    const habits = localDb.getAll('habits');
    const goals = localDb.getAll('goals');

    const completedTasks = tasks.filter(t => t.completed).length;
    const totalTasks = tasks.length;
    const totalStreaks = habits.reduce((sum, h) => sum + (h.streak || 0), 0);
    const avgProgress = goals.length > 0 
      ? goals.reduce((sum, g) => sum + (g.progress || 0), 0) / goals.length 
      : 0;

    return {
      totalTasks,
      completedTasks,
      completionRate: totalTasks > 0 ? (completedTasks / totalTasks * 100).toFixed(1) : 0,
      totalHabits: habits.length,
      totalStreaks,
      totalGoals: goals.length,
      avgGoalProgress: avgProgress.toFixed(1)
    };
  }
};
