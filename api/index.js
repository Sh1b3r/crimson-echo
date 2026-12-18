const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_PATH = path.join('/tmp', 'crimson-echo-db.json');

function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return { users: [], sessions: {}, records: [], blitz: [] };
    }
    const d = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    if (!Array.isArray(d.blitz)) d.blitz = [];
    return d;
  } catch (_) {
    return { users: [], sessions: {}, records: [], blitz: [] };
  }
}

function writeDb(db) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db), 'utf8');
  } catch (_) {
    // Ignore transient /tmp write errors
  }
}

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, s, 64).toString('hex');
  return { salt: s, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(expectedHash, 'hex'));
}

function getAuthUser(req, db) {
  const auth = req.headers['authorization'] || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !db.sessions[token]) return null;
  const userId = db.sessions[token];
  return db.users.find((u) => u.id === userId) || null;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const urlObj = new URL(req.url, 'https://crimson-echo.vercel.app');
  const pathname = urlObj.pathname;
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

  try {
    const db = readDb();

    if (pathname === '/api/register' && req.method === 'POST') {
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      if (!/^[a-zA-Z0-9_-]{3,20}$/.test(username)) {
        return res.status(400).json({ error: 'Username must be 3-20 chars (letters, numbers, _ or -).' });
      }
      if (password.length < 4 || password.length > 64) {
        return res.status(400).json({ error: 'Password must be at least 4 characters.' });
      }
      if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        return res.status(409).json({ error: 'Username already registered.' });
      }
      const creds = hashPassword(password);
      const user = {
        id: crypto.randomUUID(),
        username,
        salt: creds.salt,
        hash: creds.hash,
        createdAt: new Date().toISOString(),
      };
      const token = crypto.randomBytes(24).toString('hex');
      db.users.push(user);
      db.sessions[token] = user.id;
      writeDb(db);
      return res.status(201).json({ token, user: { id: user.id, username: user.username } });
    }

    if (pathname === '/api/login' && req.method === 'POST') {
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      const user = db.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
      if (!user || !verifyPassword(password, user.salt, user.hash)) {
        return res.status(401).json({ error: 'Invalid username or password.' });
      }
      const token = crypto.randomBytes(24).toString('hex');
      db.sessions[token] = user.id;
      writeDb(db);
      return res.status(200).json({ token, user: { id: user.id, username: user.username } });
    }

    if (pathname === '/api/me' && req.method === 'GET') {
      const user = getAuthUser(req, db);
      if (!user) return res.status(401).json({ error: 'Not authenticated' });
      return res.status(200).json({ user: { id: user.id, username: user.username } });
    }

    if (pathname === '/api/records' && req.method === 'GET') {
      const levelParam = urlObj.searchParams.get('level') || 'all';
      let list = db.records.slice();
      if (levelParam !== 'all') {
        list = list.filter((r) => String(r.levelKey) === String(levelParam));
      }
      list.sort((a, b) => (a.timeMs !== b.timeMs ? a.timeMs - b.timeMs : a.pulses - b.pulses));
      return res.status(200).json({ records: list.slice(0, 100) });
    }

    if (pathname === '/api/records' && req.method === 'POST') {
      const user = getAuthUser(req, db);
      if (!user) return res.status(401).json({ error: 'Registration required to submit records.' });
      const levelKey = String(body.levelKey || '').trim();
      const levelName = String(body.levelName || levelKey).slice(0, 40);
      const timeMs = Math.round(Number(body.timeMs));
      const pulses = Math.max(0, Math.round(Number(body.pulses) || 0));
      const stars = Math.max(1, Math.min(3, Math.round(Number(body.stars) || 1)));
      if (!levelKey || !Number.isFinite(timeMs) || timeMs < 200 || timeMs > 3600000) {
        return res.status(400).json({ error: 'Invalid record payload.' });
      }
      const idx = db.records.findIndex((r) => r.userId === user.id && String(r.levelKey) === levelKey);
      let improved = false;
      const entry = {
        userId: user.id,
        username: user.username,
        levelKey,
        levelName,
        timeMs,
        pulses,
        stars,
        updatedAt: new Date().toISOString(),
      };
      if (idx >= 0) {
        if (timeMs < db.records[idx].timeMs) {
          entry.stars = Math.max(db.records[idx].stars, stars);
          db.records[idx] = entry;
          improved = true;
        }
      } else {
        db.records.push(entry);
        improved = true;
      }
      writeDb(db);
      return res.status(200).json({ saved: true, improved });
    }

    if (pathname === '/api/blitz' && req.method === 'GET') {
      const list = (db.blitz || []).slice().sort((a, b) => b.score - a.score);
      return res.status(200).json({ records: list.slice(0, 50) });
    }

    if (pathname === '/api/blitz' && req.method === 'POST') {
      const user = getAuthUser(req, db);
      if (!user) return res.status(401).json({ error: 'Registration required to save Blitz scores.' });
      const score = Math.max(0, Math.round(Number(body.score) || 0));
      if (score <= 0 || score > 500) return res.status(400).json({ error: 'Invalid Blitz score.' });
      const idx = db.blitz.findIndex((r) => r.userId === user.id);
      let improved = false;
      const entry = { userId: user.id, username: user.username, score, updatedAt: new Date().toISOString() };
      if (idx >= 0) {
        if (score > db.blitz[idx].score) {
          db.blitz[idx] = entry;
          improved = true;
        }
      } else {
        db.blitz.push(entry);
        improved = true;
      }
      writeDb(db);
      return res.status(200).json({ saved: true, improved });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
};
