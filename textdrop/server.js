const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const HOST = process.env.HOST || '0.0.0.0';
const PORT = Number(process.env.PORT || 8080);
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'entries.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');

function readEntries() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeEntries(entries) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(entries, null, 2), 'utf8');
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function sendFile(res, filePath, contentType = 'text/html; charset=utf-8') {
  try {
    const data = fs.readFileSync(filePath);
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    return sendFile(res, path.join(PUBLIC_DIR, 'index.html'));
  }

  if (req.method === 'GET' && url.pathname === '/app.js') {
    return sendFile(res, path.join(PUBLIC_DIR, 'app.js'), 'application/javascript; charset=utf-8');
  }

  if (req.method === 'GET' && url.pathname === '/api/entries') {
    return sendJson(res, 200, { entries: readEntries() });
  }

  if (req.method === 'POST' && url.pathname === '/api/entries') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1_000_000) req.destroy();
    });

    req.on('end', () => {
      try {
        const parsed = JSON.parse(body || '{}');
        const text = String(parsed.text || '').trim();
        if (!text) return sendJson(res, 400, { error: 'text is required' });

        const entries = readEntries();
        const entry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          text,
          createdAt: new Date().toISOString(),
          sourceIp: req.socket.remoteAddress || null
        };

        entries.unshift(entry);
        writeEntries(entries.slice(0, 1000));
        return sendJson(res, 201, { ok: true, entry });
      } catch (e) {
        return sendJson(res, 400, { error: 'invalid JSON payload' });
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, HOST, () => {
  console.log(`TextDrop running at http://${HOST}:${PORT}`);
  console.log(`If sharing on LAN, use your computer's local IP: http://<your-ip>:${PORT}`);
});
