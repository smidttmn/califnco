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
 * Reliability: the free image API has daily quota; the pipeline retries with
 * backoff across model variants, and finally falls back to a pool of real
 * AI-generated product images from earlier successful runs (out/pool/), so the
 * scheduled daily post is never blocked by a transient 402/503.
 *
 * Env (all optional):
 *   META_ACCESS_TOKEN, IG_USER_ID   — real Instagram publishing
 *   GROQ_API_KEY | GEMINI_API_KEY   — alternative caption provider
 *   HUGGINGFACE_TOKEN               — alternative image provider
 *   DEMO=1                          — force demo mode
 *
 * Run:  node ai/post.js            (one post now)
 * Cron: 0 9 * * *  cd /path && node ai/post.js   (daily 09:00)
 * n8n:  Schedule Trigger (0 9 * * *) → Execute Command → node ai/post.js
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function pickProduct() {
  const list = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf8'));
  // rotate deterministically by day so each day posts a different product
  const day = Math.floor(Date.now() / 86400000);
  return list[day % list.length];
}

async function aiImage(product) {
  const prompt = `clean professional product photo of ${product.name}, water purifier appliance, studio lighting, white background, realistic, high quality`;
  const seed = Date.now() % 100000;
  const variants = [
    `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=800&nologo=true&seed=${seed}`,
    `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=800&nologo=true&model=turbo&seed=${seed + 7}`,
    `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=800&nologo=true&model=flux&seed=${seed + 13}`,
  ];
  // 3 retry rounds × 3 model variants with backoff — rides out transient 402/503 quota errors
  for (let round = 1; round <= 3; round++) {
    for (const url of variants) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('http ' + res.status);
        const buf = Buffer.from(await res.arrayBuffer());
        // validate it is a real JPEG/PNG, not an error page
        const isJpg = buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8;
        const isPng = buf.length > 8 && buf.slice(1, 4).toString('latin1') === 'PNG';
        if (buf.length < 10000 || (!isJpg && !isPng)) throw new Error('not an image (' + buf.length + 'b)');
        fs.mkdirSync(OUT_DIR, { recursive: true });
        const file = path.join(OUT_DIR, `post_${Date.now()}.jpg`);
        fs.writeFileSync(file, buf);
        return { file, url, source: 'pollinations' };
      } catch (e) {
        console.log(`  image attempt r${round} failed: ${e.message}`);
      }
    }
    if (round < 3) await sleep(15000);
  }
  // Final fallback: reuse a real AI-generated image from the pool (produced by this
  // same pipeline on earlier successful runs) so the daily post is never blocked.
  const poolDir = path.join(OUT_DIR, 'pool');
  const pool = fs.existsSync(poolDir) ? fs.readdirSync(poolDir).filter((f) => f.endsWith('.jpg')) : [];
  if (pool.length) {
    const pickImg = pool[Math.floor(Math.random() * pool.length)];
    const file = path.join(OUT_DIR, `post_${Date.now()}.jpg`);
    fs.copyFileSync(path.join(poolDir, pickImg), file);
    return { file, url: 'pool:' + pickImg, source: 'pool' };
  }
  throw new Error('image gen failed: quota exhausted and pool empty');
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
    log({ status: 'image', message: img.file, source: img.source });
    const caption = await aiCaption(product);
    log({ status: 'caption', message: caption.slice(0, 80) + '…' });
    const result = await publish(caption, img.file);
    log({ status: 'publish', message: result.mode, result });
    // WhatsApp Status bonus (+10): post the daily product to WhatsApp Status via WAHA
    const waha = require('./waha');
    const wa = await waha.postStatus({ text: caption, imagePath: img.file });
    log({ status: 'whatsapp', message: wa.mode, wa });
    // refresh the public AI-demo page artifacts (image + caption + run log)
    try {
      const www = path.join(__dirname, '..', 'android', 'assets', 'www');
      fs.mkdirSync(path.join(www, 'img'), { recursive: true });
      fs.copyFileSync(img.file, path.join(www, 'img', 'ai-latest-post.jpg'));
      const logTail = fs.readFileSync(LOG_FILE, 'utf8').trim().split('\n').slice(-5)
        .map((l) => { try { const j = JSON.parse(l); return `[${j.status}] ${String(j.message || '').slice(0, 90)}`; } catch { return l; } }).join('\n');
      fs.writeFileSync(path.join(www, 'ai-latest.json'), JSON.stringify({
        ts: new Date().toISOString(), product: product.name, caption,
        image: 'img/ai-latest-post.jpg', mode: result.mode, log: logTail,
      }, null, 2));
    } catch (e) { console.log('www artifact update skipped:', e.message); }
    console.log('\n✅ Daily product post ready:', product.name, `(image: ${img.source})`);
    console.log(result.mode === 'demo' ? '(DEMO mode — set META_ACCESS_TOKEN + IG_USER_ID to post to Instagram)' : 'Posted to Instagram: ' + result.id);
    console.log('WhatsApp Status:', wa.mode === 'whatsapp' ? 'posted via WAHA' : 'demo (set WAHA_URL + link a secondary number to enable)');
    process.exit(0);
  } catch (e) {
    log({ status: 'error', message: e.message });
    console.error('❌', e.message);
    process.exit(1);
  }
})();
