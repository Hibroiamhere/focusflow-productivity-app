import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import pkg from 'sqlite3';
const { Database } = pkg;
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, 'focusflow.db');

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // needed for dev mode
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Rate limiting to prevent brute force attacks
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 auth requests per windowMs
  message: 'Too many authentication attempts, please try again later.'
});

app.use(cors());
app.use(bodyParser.json());
app.use(limiter);

// Initialize Database
const db = new Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Error opening database', err.message);
  } else {
    console.log('✅ Connected to SQLite database.');
    db.run(`CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      data TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) console.error('Error creating table', err);
    });
    
    db.run(`CREATE TABLE IF NOT EXISTS kv_store (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, async (err) => {
        if (err) {
          console.error('Error creating kv_store', err);
        } else {
          // Migration: Hash old plain-text PINs if they exist
          try {
            const settingsRow = await get('SELECT value FROM kv_store WHERE key = ?', ['settings']);
            if (settingsRow) {
              const settings = JSON.parse(settingsRow.value);
              // If there's an old 'pin' but no 'hashedPin', migrate it
              if (settings.pin && !settings.hashedPin) {
                console.log('🔄 Migrating old plain-text PIN to secure hash...');
                const hashedPin = await bcrypt.hash(String(settings.pin), 10);
                settings.hashedPin = hashedPin;
                // Delete the old plain-text pin for security
                delete settings.pin;
                await run('INSERT OR REPLACE INTO kv_store (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)', 
                  ['settings', JSON.stringify(settings)]);
                console.log('✅ PIN migrated successfully.');
              }
            }
          } catch (migrateErr) {
            console.error('Migration error:', migrateErr);
          }
        }
    });
  }
});

// Helper to wrap db calls in promises
const run = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function (err) {
    if (err) reject(err);
    else resolve(this);
  });
});

const all = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => {
    if (err) reject(err);
    else resolve(rows);
  });
});

const get = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (err, row) => {
    if (err) reject(err);
    else resolve(row);
  });
});

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Password/PIN verification endpoint with rate limiting
app.post('/api/auth/verify-pin', authLimiter, async (req, res) => {
  try {
    const { pin } = req.body;
    if (!pin) {
      return res.status(400).json({ error: 'PIN is required' });
    }
    
    const settingsRow = await get('SELECT value FROM kv_store WHERE key = ?', ['settings']);
    if (!settingsRow) {
      return res.status(404).json({ error: 'Settings not found' });
    }
    
    const settings = JSON.parse(settingsRow.value);
    if (!settings.hashedPin) {
      return res.status(400).json({ error: 'No PIN set' });
    }
    
    const isValid = await bcrypt.compare(pin, settings.hashedPin);
    res.json({ valid: isValid });
  } catch (err) {
    console.error('PIN verification error:', err);
    res.status(500).json({ error: 'Verification failed' });
  }
});

// Set new PIN endpoint with rate limiting
app.post('/api/auth/set-pin', authLimiter, async (req, res) => {
  try {
    const { pin } = req.body;
    if (!pin || pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      return res.status(400).json({ error: 'PIN must be exactly 4 digits' });
    }
    
    const hashedPin = await bcrypt.hash(pin, 10);
    
    const settingsRow = await get('SELECT value FROM kv_store WHERE key = ?', ['settings']);
    const settings = settingsRow ? JSON.parse(settingsRow.value) : {};
    settings.hashedPin = hashedPin;
    settings.appLock = true;
    
    await run('INSERT OR REPLACE INTO kv_store (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)', 
      ['settings', JSON.stringify(settings)]);
    
    res.json({ success: true });
  } catch (err) {
    console.error('PIN setup error:', err);
    res.status(500).json({ error: 'Failed to set PIN' });
  }
});

// Generic GET all items of a type
app.get('/api/:type', async (req, res) => {
  const { type } = req.params;
  try {
    if (type === 'settings') {
        const row = await get('SELECT value FROM kv_store WHERE key = ?', ['settings']);
        res.json(row ? JSON.parse(row.value) : {});
        return;
    }
    
    const rows = await all('SELECT * FROM items WHERE type = ?', [type]);
    const items = rows.map(row => JSON.parse(row.data));
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generic POST (create)
app.post('/api/:type', async (req, res) => {
  const { type } = req.params;
  const item = req.body;
  
  try {
    if (type === 'settings') {
        await run('INSERT OR REPLACE INTO kv_store (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)', ['settings', JSON.stringify(item)]);
        res.json(item);
        return;
    }
    
    if (!item.id) {
        item.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    }
    
    await run('INSERT OR REPLACE INTO items (id, type, data, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)', [item.id, type, JSON.stringify(item)]);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generic PUT (update)
app.put('/api/:type/:id', async (req, res) => {
  const { type, id } = req.params;
  const item = req.body;
  
  try {
    if (item.id && item.id !== id) {
        return res.status(400).json({ error: 'ID mismatch' });
    }
    const finalItem = { ...item, id };
    
    await run('INSERT OR REPLACE INTO items (id, type, data, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)', [id, type, JSON.stringify(finalItem)]);
    res.json(finalItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generic DELETE
app.delete('/api/:type/:id', async (req, res) => {
  const { type, id } = req.params;
  try {
    await run('DELETE FROM items WHERE id = ? AND type = ?', [id, type]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Sync endpoint
app.get('/api/sync/all', async (req, res) => {
    try {
        const rows = await all('SELECT * FROM items');
        const settingsRow = await get('SELECT value FROM kv_store WHERE key = ?', ['settings']);
        
        const data = {
            tasks: [],
            goals: [],
            habits: [],
            notes: [],
            reviews: [],
            categories: [], 
            templates: [],
            settings: settingsRow ? JSON.parse(settingsRow.value) : null
        };
        
        rows.forEach(row => {
            if (data[row.type]) {
                data[row.type].push(JSON.parse(row.data));
            } else {
                data[row.type] = [JSON.parse(row.data)];
            }
        });
        
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Statistics endpoint
app.get('/api/stats', async (req, res) => {
    try {
        const tasks = await all('SELECT data FROM items WHERE type = ?', ['tasks']);
        const habits = await all('SELECT data FROM items WHERE type = ?', ['habits']);
        const goals = await all('SELECT data FROM items WHERE type = ?', ['goals']);
        
        const parsedTasks = tasks.map(t => JSON.parse(t.data));
        const completedTasks = parsedTasks.filter(t => t.completed).length;
        const totalTasks = parsedTasks.length;
        
        const parsedHabits = habits.map(h => JSON.parse(h.data));
        const totalStreaks = parsedHabits.reduce((sum, h) => sum + (h.streak || 0), 0);
        
        const parsedGoals = goals.map(g => JSON.parse(g.data));
        const avgProgress = parsedGoals.length > 0 
            ? parsedGoals.reduce((sum, g) => sum + (g.progress || 0), 0) / parsedGoals.length 
            : 0;
        
        res.json({
            totalTasks,
            completedTasks,
            completionRate: totalTasks > 0 ? (completedTasks / totalTasks * 100).toFixed(1) : 0,
            totalHabits: parsedHabits.length,
            totalStreaks,
            totalGoals: parsedGoals.length,
            avgGoalProgress: avgProgress.toFixed(1)
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n✅ Backend server running on http://localhost:${PORT}`);
  console.log(`📡 Network access enabled - accessible from all devices on your network\n`);
});
