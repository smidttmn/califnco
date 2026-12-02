#!/usr/bin/env python3
# Additive: add POST /status (WhatsApp status@broadcast) to wa-bridge gateway (bot.js).
# Safe: unique-anchor splice + caller runs `node --check`; restores backup on failure.
import sys

path = '/home/smidt/assistant/wa-bridge/bot.js'
block = """  if (req.method === 'POST' && req.url === '/status') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 20 * 1024 * 1024) req.destroy(); });
    req.on('end', async () => {
      try {
        const { text, imageBase64, caption, mimetype } = JSON.parse(body || '{}');
        try { if (!client.info) return j(503, { ok: false, error: 'WhatsApp не инициализирован' }); } catch (e) { return j(503, { ok: false, error: 'WhatsApp не инициализирован' }); }
        if (imageBase64) {
          const media = new MessageMedia(mimetype || 'image/jpeg', String(imageBase64), 'status.jpg');
          await client.sendMessage('status@broadcast', media, { caption: String(caption || text || '') });
        } else if (text) {
          await client.sendMessage('status@broadcast', String(text));
        } else {
          return j(400, { ok: false, error: 'text или imageBase64 обязателен' });
        }
        console.log('GW_STATUS ->', imageBase64 ? 'image' : 'text', String(caption || text || '').slice(0, 60).replace(/\\n/g, ' '));
        j(200, { ok: true });
      } catch (e) {
        console.error('GW_STATUS_ERR', e && (e.stack || e.message || String(e)));
        j(500, { ok: false, error: String(e && e.message || e).slice(0, 200) });
      }
    });
    return;
  }
"""

anchor = "  j(404, { ok: false, error: 'not found' });\n}).listen(GW_PORT,"
src = open(path, encoding='utf-8').read()
if '/status' in src:
    print('SKIP: /status already present'); sys.exit(0)
n = src.count(anchor)
if n != 1:
    print('ANCHOR NOT UNIQUE:', n); sys.exit(1)
new = src.replace(anchor, block.rstrip() + "\n" + anchor)
open(path, 'w', encoding='utf-8').write(new)
print('SPLICED OK, new size', len(new))
