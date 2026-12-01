#!/usr/bin/env node
/**
 * Photorealistic product + landing images via Pollinations (image.pollinations.ai).
 * Network is flaky and the free tier rate-limits (HTTP 402), so this generator is
 * patient: low concurrency, many retries with backoff, resumable (skips good files).
 *
 * Outputs:
 *   ai/out/products/<id>.jpg   (55 product photos, unique prompt each)
 *   ai/out/landing/hero.jpg    (landing hero)
 *   ai/out/landing/feature-<n>.jpg  (landing feature cards)
 *
 * Run (background, until done):  node tools/gen_ai_images.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.dirname(__dirname);
const PROD_OUT = path.join(ROOT, 'ai', 'out', 'products');
const LAND_OUT = path.join(ROOT, 'ai', 'out', 'landing');
const CONCURRENCY = 1;          // keep low to avoid 402
const MAX_ATTEMPTS = 40;        // patient
fs.mkdirSync(PROD_OUT, { recursive: true });
fs.mkdirSync(LAND_OUT, { recursive: true });

const CAT_CONTEXT = {
  purifiers: (n, d) => `professional e-commerce product photography of a modern ${n} water purifier, sleek design with digital display and faucet, ${d}, placed on a clean bright kitchen countertop, soft studio lighting, crisp focus, photorealistic, high detail, 8k, catalog shot`,
  dispensers: (n, d) => `professional product photo of a ${n} water dispenser, tall appliance with hot and cold taps, ${d}, clean white studio background, soft shadows, photorealistic, sharp detail, commercial photography`,
  pumps: (n, d) => `professional product photography of a ${n} water pump, robust metal industrial body with pipes and motor, ${d}, clean studio background, dramatic soft lighting, photorealistic, high detail`,
  filters: (n, d) => `professional product photo of a ${n} water filter cartridge, clean cylindrical body with fine detail, ${d}, white studio background, macro detail, photorealistic, commercial catalog shot`,
  spares: (n, d) => `professional product photography of a ${n} plumbing spare part, clean metal and plastic components, ${d}, white studio background, soft reflections, photorealistic, high detail`,
};

function loadProducts() {
  // read ALL products from the DB (55), not the small ai/products.json subset
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(path.join(ROOT, 'server', 'data', 'califnco.db'));
  const rows = db.prepare('SELECT id, name_en AS name, category, desc_en AS description FROM products').all();
  db.close();
  return rows;
}

function promptFor(p) {
  const ctx = CAT_CONTEXT[p.category] || CAT_CONTEXT.purifiers;
  return ctx(p.name, p.description || '');
}

async function fetchImage(prompt, seed, size) {
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${size}&height=${size}&nologo=true&seed=${seed}`;
  const res = await fetch(url);
  if (res.status === 402) throw new Error('402');
  if (!res.ok) throw new Error('http ' + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 8000) throw new Error('too-small ' + buf.length);
  return buf;
}

async function generate(outPath, prompt, seed, size = 640) {
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 20000) return 'skip';
  for (let a = 1; a <= MAX_ATTEMPTS; a++) {
    try {
      const buf = await fetchImage(prompt, seed, size);
      fs.writeFileSync(outPath, buf);
      return 'ok';
    } catch (e) {
      const is402 = e.message === '402';
      const wait = is402 ? (8000 + a * 2000) : (1500 + a * 800);
      if (a % 5 === 0 || is402) console.log(`  [${path.basename(outPath)}] try ${a}: ${e.message} -> wait ${Math.round(wait / 1000)}s`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  return 'fail';
}

function seedFrom(id) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 100000;
}

async function worker(queue, tally) {
  while (queue.length) {
    const job = queue.shift();
    const r = await generate(job.out, job.prompt, job.seed, job.size || 768);
    tally[r] = (tally[r] || 0) + 1;
    console.log(`[${tally.ok || 0}+ done] ${path.basename(job.out)} -> ${r}`);
  }
}

(async () => {
  const jobs = [];
  // products
  for (const p of loadProducts()) {
    jobs.push({ out: path.join(PROD_OUT, p.id + '.jpg'), prompt: promptFor(p), seed: seedFrom(p.id) });
  }
  // landing hero + feature cards
  jobs.push({ out: path.join(LAND_OUT, 'hero.jpg'), size: 1024,
    prompt: 'cinematic wide product photography of a premium white and blue RO water purifier pouring a glass of crystal clear water, bright modern kitchen background with soft bokeh, water splash, professional advertising photo, photorealistic, 8k, high detail' , seed: 1001 });
  const features = [
    'close-up of pure water pouring into a clear glass from a modern water purifier, sparkling clean water, bright kitchen, photorealistic advertising photo',
    'modern smart water purifier with glowing digital display on a kitchen wall, IoT technology, clean minimal design, photorealistic product photo',
    'a technician installing a water purifier, professional service, clean bright setting, photorealistic',
    'family drinking clean water in a bright modern kitchen, lifestyle photography, warm light, photorealistic',
  ];
  features.forEach((f, i) => jobs.push({ out: path.join(LAND_OUT, `feature-${i + 1}.jpg`), prompt: f, seed: 2001 + i, size: 640 }));

  console.log('jobs:', jobs.length);
  const tally = {};
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(jobs, tally)));
  console.log('\nSUMMARY', tally);
  console.log('products ok:', fs.readdirSync(PROD_OUT).filter((f) => f.endsWith('.jpg')).length,
              '| landing ok:', fs.readdirSync(LAND_OUT).filter((f) => f.endsWith('.jpg')).length);
})();
