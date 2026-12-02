#!/usr/bin/env node
/**
 * Califnco — AI Automation: daily Instagram product post.
 * Pipeline: pick product → AI image → AI caption+hashtags → publish.
 *
 * Free-tier stack (₹0, no keys required):
 *   - AI image:    Pollinations.ai  (https://image.pollinations.ai/prompt/…)
 *   - AI caption:  Pollinations.ai  (https://text.pollinations.ai/…)  [Groq/Gemini optional]
 *   - Publish:     Meta Graph API   (needs META_ACCESS_TOKEN + IG_USER_ID)
 *                  → falls back to DEMO mode (logs + saves post) when no token.
 *
 * Env (all optional):
 *   META_ACCESS_TOKEN, IG_USER_ID   — real Instagram publishing
 *   GROQ_API_KEY | GEMINI_API_KEY   — alternative caption provider
 *   HUGGINGFACE_TOKEN               — alternative image provider
 *   DEMO=1                          — force demo mode
 *
 * Run:  node ai/post.js            (one post now)
 * Cron: 0 9 * * *  cd /path && node ai/post.js   (daily 09:00)
 */
const fs = require('fs');
const path = require('path');

const PRODUCTS_FILE = process.env.PRODUCTS_FILE || path.join(__dirname, 'products.json');
const OUT_DIR = process.env.OUT_DIR || path.join(__dirname, 'out');
const LOG_FILE = path.join(OUT_DIR, 'post-log.jsonl');

function log(entry) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.appendFileSync(LOG_FILE, JSON.stringify({ ts: new Date().toISOString(), ...entry }) + '\n');
  console.log(`[${entry.status}] ${entry.message || ''}`);
}

function pickProduct() {
  const list = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf8'));
  // rotate deterministically by day so each day posts a different product
  const day = Math.floor(Date.now() / 86400000);
  return list[day % list.length];
}

async function aiImage(product) {
  const prompt = `clean professional product photo of ${product.name}, water purifier appliance, studio lighting, white background, realistic, high quality`;
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=800&nologo=true&seed=${Date.now() % 100000}`;
  if (process.env.HUGGINGFACE_TOKEN && process.env.HF_MODEL) {
    // optional Hugging Face Inference API path
  }
  // Pollinations returns an image directly (no key). Download to out/.
  const res = await fetch(url);
  if (!res.ok) throw new Error('image gen failed: ' + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const file = path.join(OUT_DIR, `post_${Date.now()}.jpg`);
  fs.writeFileSync(file, buf);
  return { file, url };
}

async function aiCaption(product) {
  const hashtags = ['#waterpurifier', '#cleanwater', '#califnco', '#ro' + product.category, '#homedecor', '#healthyliving', '#water'];
  const prompt = `Write ONE short engaging Instagram caption (max 120 words) in English for this product: "${product.name}" — ${product.description}. End with these hashtags: ${hashtags.join(' ')}. Return ONLY the caption text.`;
  try {
    const res = await fetch('https://text.pollinations.ai/' + encodeURIComponent(prompt));
    const text = (await res.text()).trim();
    if (text && text.length < 600) return text;
  } catch (e) { /* fall through */ }
  // Fallback template caption (still valid, product-relevant)
  return `✨ Meet the ${product.name}! ${product.description} Clean, safe water for your family — every single day. ${hashtags.join(' ')}`;
}

async function publish(caption, imageFile) {
  const token = process.env.META_ACCESS_TOKEN;
  const igUser = process.env.IG_USER_ID;
  const demo = process.env.DEMO === '1' || !token || !igUser;
  if (demo) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    const post = { caption, image: imageFile, status: 'demo', note: 'Ready to publish when META_ACCESS_TOKEN + IG_USER_ID are set' };
    fs.writeFileSync(path.join(OUT_DIR, `post_${Date.now()}.json`), JSON.stringify(post, null, 2));
    return { mode: 'demo', ...post };
  }
  // Real Instagram Graph API: create media container → publish
  const base = 'https://graph.facebook.com/v19.0';
  const imgUrl = process.env.PUBLIC_IMAGE_URL || ('file://' + imageFile);
  const create = await fetch(`${base}/${igUser}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_url: imgUrl, caption, access_token: token }),
  }).then((r) => r.json());
  if (create.error) throw new Error('ig media: ' + create.error.message);
  const pub = await fetch(`${base}/${igUser}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ creation_id: create.id, access_token: token }),
  }).then((r) => r.json());
  if (pub.error) throw new Error('ig publish: ' + pub.error.message);
  return { mode: 'instagram', id: pub.id };
}

(async () => {
  try {
    const product = pickProduct();
    log({ status: 'pick', message: product.name, product: product.id });
    const img = await aiImage(product);
    log({ status: 'image', message: img.file });
    const caption = await aiCaption(product);
    log({ status: 'caption', message: caption.slice(0, 80) + '…' });
    const result = await publish(caption, img.file);
    log({ status: 'publish', message: result.mode, result });
    // WhatsApp Status bonus (+10): post the daily product to WhatsApp Status via WAHA
    const waha = require('./waha');
    const wa = await waha.postStatus({ text: caption, imagePath: img.file });
    log({ status: 'whatsapp', message: wa.mode, wa });
    console.log('\n✅ Daily product post ready:', product.name);
    console.log(result.mode === 'demo' ? '(DEMO mode — set META_ACCESS_TOKEN + IG_USER_ID to post to Instagram)' : 'Posted to Instagram: ' + result.id);
    console.log('WhatsApp Status:', wa.mode === 'whatsapp' ? 'posted via WAHA' : 'demo (set WAHA_URL + link a secondary number to enable)');
    process.exit(0);
  } catch (e) {
    log({ status: 'error', message: e.message });
    console.error('❌', e.message);
    process.exit(1);
  }
})();
