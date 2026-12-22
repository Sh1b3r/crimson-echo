const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ico': 'image/x-icon'
};

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = { users: [], sessions: {}, records: [], blitz: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDb();
  try {
    const d = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    if (!Array.isArray(d.blitz)) d.blitz = [];
    return d;
  } catch (e) {
    return { users: [], sessions: {}, records: [], blitz: [] };
  }
}

function writeDb(db) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, s, 64).toString('hex');
  return { salt: s, hash: hash };
}

function verifyPassword(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(expectedHash, 'hex'));
}

function parseBody(req) {
  return new Promise(function (resolve, reject) {
    let body = '';
    req.on('data', function (chunk) {
      body += chunk;
      if (body.length > 65536) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', function () {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

function getAuthUser(req, db) {
  const auth = req.headers['authorization'] || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !db.sessions[token]) return null;
  const userId = db.sessions[token];
  return db.users.find(function (u) { return u.id === userId; }) || null;
}

const server = http.createServer(async function (req, res) {
  const urlObj = new URL(req.url, 'http://localhost:' + PORT);
  const pathname = urlObj.pathname;

  // --- API ROUTES ---
  if (pathname.startsWith('/api/')) {
    try {
      const db = readDb();

      if (pathname === '/api/register' && req.method === 'POST') {
        const body = await parseBody(req);
        const username = String(body.username || '').trim();
        const password = String(body.password || '');

        if (!/^[a-zA-Z0-9_-]{3,20}$/.test(username)) {
          return sendJson(res, 400, { error: 'Username must be 3-20 chars (letters, numbers, _ or -).' });
        }
        if (password.length < 4 || password.length > 64) {
          return sendJson(res, 400, { error: 'Password must be at least 4 characters.' });
        }
        const exists = db.users.some(function (u) { return u.username.toLowerCase() === username.toLowerCase(); });
        if (exists) {
          return sendJson(res, 409, { error: 'Username already registered.' });
        }

        const creds = hashPassword(password);
        const user = {
          id: crypto.randomUUID(),
          username: username,
          salt: creds.salt,
          hash: creds.hash,
          createdAt: new Date().toISOString()
        };
        const token = crypto.randomBytes(24).toString('hex');
        db.users.push(user);
        db.sessions[token] = user.id;
        writeDb(db);

        return sendJson(res, 201, { token: token, user: { id: user.id, username: user.username } });
      }

      if (pathname === '/api/login' && req.method === 'POST') {
        const body = await parseBody(req);
        const username = String(body.username || '').trim();
        const password = String(body.password || '');

        const user = db.users.find(function (u) { return u.username.toLowerCase() === username.toLowerCase(); });
        if (!user || !verifyPassword(password, user.salt, user.hash)) {
          return sendJson(res, 401, { error: 'Invalid username or password.' });
        }

        const token = crypto.randomBytes(24).toString('hex');
        db.sessions[token] = user.id;
        writeDb(db);

        return sendJson(res, 200, { token: token, user: { id: user.id, username: user.username } });
      }

      if (pathname === '/api/me' && req.method === 'GET') {
        const user = getAuthUser(req, db);
        if (!user) return sendJson(res, 401, { error: 'Not authenticated' });
        return sendJson(res, 200, { user: { id: user.id, username: user.username } });
      }

      if (pathname === '/api/records' && req.method === 'GET') {
        const levelParam = urlObj.searchParams.get('level') || 'all';
        let list = db.records.slice();
        if (levelParam !== 'all') {
          list = list.filter(function (r) { return String(r.levelKey) === String(levelParam); });
        }
        list.sort(function (a, b) {
          if (a.timeMs !== b.timeMs) return a.timeMs - b.timeMs;
          return a.pulses - b.pulses;
        });
        return sendJson(res, 200, { records: list.slice(0, 100) });
      }

      if (pathname === '/api/records' && req.method === 'POST') {
        const user = getAuthUser(req, db);
        if (!user) {
          return sendJson(res, 401, { error: 'Registration required to submit records.' });
        }
        const body = await parseBody(req);
        const levelKey = String(body.levelKey || '').trim();
        const levelName = String(body.levelName || levelKey).slice(0, 40);
        const timeMs = Math.round(Number(body.timeMs));
        const pulses = Math.max(0, Math.round(Number(body.pulses) || 0));
        const stars = Math.max(1, Math.min(3, Math.round(Number(body.stars) || 1)));

        if (!levelKey || !Number.isFinite(timeMs) || timeMs < 200 || timeMs > 3600000) {
          return sendJson(res, 400, { error: 'Invalid record payload.' });
        }

        const existingIdx = db.records.findIndex(function (r) {
          return r.userId === user.id && String(r.levelKey) === levelKey;
        });

        let improved = false;
        if (existingIdx >= 0) {
          const prev = db.records[existingIdx];
          if (timeMs < prev.timeMs) {
            db.records[existingIdx] = {
              userId: user.id,
              username: user.username,
              levelKey: levelKey,
              levelName: levelName,
              timeMs: timeMs,
              pulses: pulses,
              stars: Math.max(prev.stars, stars),
              updatedAt: new Date().toISOString()
            };
            improved = true;
          }
        } else {
          db.records.push({
            userId: user.id,
            username: user.username,
            levelKey: levelKey,
            levelName: levelName,
            timeMs: timeMs,
            pulses: pulses,
            stars: stars,
            updatedAt: new Date().toISOString()
          });
          improved = true;
        }

        writeDb(db);
        return sendJson(res, 200, { saved: true, improved: improved });
      }

      if (pathname === '/api/blitz' && req.method === 'GET') {
        const list = (db.blitz || []).slice().sort(function (a, b) {
          return b.score - a.score;
        });
        return sendJson(res, 200, { records: list.slice(0, 50) });
      }

      if (pathname === '/api/blitz' && req.method === 'POST') {
        const user = getAuthUser(req, db);
        if (!user) return sendJson(res, 401, { error: 'Registration required to save Blitz scores.' });
        const body = await parseBody(req);
        const score = Math.max(0, Math.round(Number(body.score) || 0));
        if (score <= 0 || score > 500) return sendJson(res, 400, { error: 'Invalid Blitz score.' });

        const idx = db.blitz.findIndex(function (r) { return r.userId === user.id; });
        let improved = false;
        if (idx >= 0) {
          if (score > db.blitz[idx].score) {
            db.blitz[idx] = { userId: user.id, username: user.username, score: score, updatedAt: new Date().toISOString() };
            improved = true;
          }
        } else {
          db.blitz.push({ userId: user.id, username: user.username, score: score, updatedAt: new Date().toISOString() });
          improved = true;
        }
        writeDb(db);
        return sendJson(res, 200, { saved: true, improved: improved });
      }

      return sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      return sendJson(res, 500, { error: err.message || 'Server error' });
    }
  }

  // --- STATIC FILE SERVING ---
  let filePath = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(resolved, function (err, content) {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

ensureDb();
server.listen(PORT, function () {
  console.log('Crimson Echo server running at http://localhost:' + PORT);
});
