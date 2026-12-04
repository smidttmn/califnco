// Califnco — AI automation trigger endpoint for n8n (and manual runs).
// POST /run  (header: X-Trigger-Key) → executes ai/post.js, returns JSON result.
// GET  /last-log                     → last post-log.jsonl entries (JSON).
// Set AI_TRIGGER_KEY before starting; keep last-log and health read-only.
const http = require('http');
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = process.env.AI_TRIGGER_PORT || 8089;
const KEY = process.env.AI_TRIGGER_KEY || 'local-development-key';
const POST_JS = path.join(__dirname, 'post.js');
const LOG = path.join(__dirname, 'out', 'post-log.jsonl');

function lastLog(n = 6) {
  try {
    const lines = fs.readFileSync(LOG, 'utf8').trim().split('\n');
    return lines.slice(-n).map((l) => { try { return JSON.parse(l); } catch { return { raw: l }; } });
  } catch { return []; }
}

const server = http.createServer((req, res) => {
  const json = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
  if (req.method === 'GET' && req.url === '/last-log') return json(200, { entries: lastLog(10) });
  if (req.method === 'GET' && req.url === '/health') return json(200, { ok: true });
  if (req.method === 'POST' && req.url === '/run') {
    if (req.headers['x-trigger-key'] !== KEY) return json(403, { error: 'bad key' });
    const t0 = Date.now();
    execFile(process.execPath, [POST_JS], { cwd: __dirname, timeout: 300000, env: { ...process.env } }, (err, stdout, stderr) => {
      json(err ? 500 : 200, {
        ok: !err, ms: Date.now() - t0,
        output: (stdout || '').slice(-2000), error: err ? String(stderr || err.message).slice(-1000) : null,
        log: lastLog(6),
      });
    });
    return;
  }
  json(404, { error: 'not found' });
});
server.listen(PORT, '0.0.0.0', () => console.log('AI trigger endpoint on :' + PORT));
