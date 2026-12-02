/**
 * wa-bridge client — posts the daily product to WhatsApp Status (Story).
 *
 * This is the WhatsApp Status bonus (+10 pts). It posts through **wa-bridge**
 * (the same WhatsApp gateway the tezmed/markerapp projects use) at
 * http://10.1.72.123:9991/status, authenticated with the `x-gw-token` header
 * (WA_GW_TOKEN from /home/smidt/assistant/wa-bridge/.env).
 *
 * The wa-bridge gateway's /status endpoint posts to WhatsApp `status@broadcast`
 * via whatsapp-web.js (image status = base64 MessageMedia, or plain text).
 *
 * Config (env):
 *   WA_BRIDGE_URL  default http://10.1.72.123:9991
 *   WA_GW_TOKEN    required — the gateway auth token
 *
 * Without wa-bridge reachable / token set, it runs in DEMO mode (logs the status
 * to ai/out/whatsapp-status.jsonl) so the workflow is complete and ready.
 */
const fs = require('fs');
const path = require('path');

const WA_BRIDGE_URL = process.env.WA_BRIDGE_URL || 'http://10.1.72.123:9991';
const WA_GW_TOKEN = process.env.WA_GW_TOKEN || '';

function demo(note) {
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  fs.appendFileSync(path.join(__dirname, 'out', 'whatsapp-status.jsonl'),
    JSON.stringify(Object.assign({ ts: new Date().toISOString(), status: 'demo' }, note)) + '\n');
  return { mode: 'demo', note: note.note || 'wa-bridge not configured — status saved to ai/out/whatsapp-status.jsonl' };
}

/**
 * Post a WhatsApp Status (Story) through wa-bridge /status.
 * Accepts text and/or a local image path (or public URL, fetched server-side).
 * Returns { mode: 'whatsapp'|'demo', ... }.
 */
async function postStatus({ text, imagePath, imageUrl }) {
  if (!WA_GW_TOKEN) {
    return demo({ text, imagePath, imageUrl, note: 'WA_GW_TOKEN not set — ready to post once wa-bridge token is configured' });
  }

  try {
    let body;
    if (imagePath && fs.existsSync(imagePath)) {
      const b64 = fs.readFileSync(imagePath).toString('base64');
      body = { imageBase64: b64, caption: text || '', mimetype: 'image/jpeg' };
    } else if (imageUrl) {
      // fetch the image server-side into base64 so /status can send it
      const r = await fetch(imageUrl);
      if (!r.ok) throw new Error('image fetch: HTTP ' + r.status);
      const buf = Buffer.from(await r.arrayBuffer());
      body = { imageBase64: buf.toString('base64'), caption: text || '', mimetype: 'image/jpeg' };
    } else {
      body = { text: text || '' };
    }

    const res = await fetch(`${WA_BRIDGE_URL}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-gw-token': WA_GW_TOKEN },
      body: JSON.stringify(body),
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.ok) return { mode: 'whatsapp', via: body.imageBase64 ? 'image' : 'text' };
    return demo({ text, imagePath, imageUrl, note: 'wa-bridge /status returned ' + res.status + ' ' + JSON.stringify(out).slice(0, 120) });
  } catch (e) {
    return demo({ text, imagePath, imageUrl, note: 'wa-bridge call failed: ' + e.message });
  }
}

module.exports = { postStatus };
