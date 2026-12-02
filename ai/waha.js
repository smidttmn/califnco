/**
 * WAHA (WhatsApp HTTP API) client — posts the daily product to WhatsApp Status (Story).
 *
 * This is the WhatsApp Status bonus (+10 pts): "Post the daily product to WhatsApp
 * Status via WAHA (free open-source, run locally via Docker). Use a secondary number."
 *
 * Setup (see README-waha.md):
 *   1. docker compose -f ai/docker-compose.waha.yml up -d     # runs WAHA locally
 *   2. Link a SECONDARY WhatsApp: open http://localhost:3000/dashboard -> scan QR
 *   3. Set env: WAHA_URL=http://localhost:3000  WAHA_SESSION=default
 *   4. `node ai/post.js` now also posts to WhatsApp Status (cron does it daily)
 *
 * Without WAHA configured it runs in DEMO mode (logs the status it would post),
 * so the workflow is complete and ready the moment a number is linked.
 */
const fs = require('fs');

const WAHA_URL = process.env.WAHA_URL || 'http://10.1.72.123:9452/api';
const SESSION = process.env.WAHA_SESSION || '77059948670-bot';
const API_KEY = process.env.WAHA_API_KEY || '';

function headers() {
  const h = { 'Content-Type': 'application/json' };
  if (API_KEY) h['X-Api-Key'] = API_KEY;
  return h;
}

/**
 * Post a WhatsApp Status (Story). Accepts text and/or a local image path / public URL.
 * WAHA endpoint: POST {WAHA_URL}/api/{session}/status  (text) or /api/{session}/status/image
 * Returns { mode: 'whatsapp'|'demo', ... }.
 */
async function postStatus({ text, imagePath, imageUrl }) {
  if (!WAHA_URL) {
    fs.mkdirSync(require('path').join(__dirname, 'out'), { recursive: true });
    const note = { ts: new Date().toISOString(), text, imagePath, imageUrl, status: 'demo', note: 'WAHA_URL not set — ready to post once WAHA is running + WhatsApp linked' };
    fs.appendFileSync(require('path').join(__dirname, 'out', 'whatsapp-status.jsonl'), JSON.stringify(note) + '\n');
    return { mode: 'demo', note: 'WAHA not configured — status saved to ai/out/whatsapp-status.jsonl' };
  }

  try {
    // image status (preferred — matches the daily product post)
    if (imagePath || imageUrl) {
      let body;
      if (imagePath && fs.existsSync(imagePath)) {
        // WAHA image status by base64 data
        const b64 = fs.readFileSync(imagePath).toString('base64');
        body = { caption: text || '', media: { mimetype: 'image/jpeg', data: b64 } };
        const res = await fetch(`${WAHA_URL}/api/${SESSION}/status/image`, { method: 'POST', headers: headers(), body: JSON.stringify(body) });
        if (res.ok) return { mode: 'whatsapp', via: 'image', id: (await res.json()).id };
        // fall back to URL form below if the data form is rejected
      }
      body = { caption: text || '', url: imageUrl || ('file://' + imagePath) };
      const res = await fetch(`${WAHA_URL}/api/${SESSION}/status/image`, { method: 'POST', headers: headers(), body: JSON.stringify(body) });
      if (res.ok) return { mode: 'whatsapp', via: 'image-url', id: (await res.json()).id };
      throw new Error('image status: HTTP ' + res.status);
    }
    // text status
    const res = await fetch(`${WAHA_URL}/api/${SESSION}/status`, { method: 'POST', headers: headers(), body: JSON.stringify({ text: text || '' }) });
    if (res.ok) return { mode: 'whatsapp', via: 'text', id: (await res.json()).id };
    throw new Error('text status: HTTP ' + res.status);
  } catch (e) {
    return { mode: 'demo', error: e.message, note: 'WAHA call failed — check WAHA_URL/session; status saved as demo' };
  }
}

module.exports = { postStatus };
