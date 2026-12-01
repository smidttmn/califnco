#!/usr/bin/env node
/**
 * Generate photorealistic AI product photos for every product via Pollinations
 * (image.pollinations.ai), with retry-until-done (network is flaky).
 *
 * Output: ai/out/products/<id>.jpg  (do NOT overwrite the reliable local PNGs)
 * When all succeed, the parent can optionally swap img/products/*.png -> these.
 *
 * Run in background:  node tools/gen_ai_images.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.dirname(__dirname);
const DBP = path.join(ROOT, 'server', 'data', 'califnco.db');
const OUT = path.join(ROOT, 'ai', 'out', 'products');
const CONCURRENCY = 3;
const RETRIES = 8;

fs.mkdirSync(OUT, { recursive: true });

function loadProducts() {
  // read from the seed JSON (no sqlite dep here)
  const p = path.join(ROOT, 'ai', 'products.json');
  const list = JSON.parse(fs.readFileSync(p, 'utf8'));
  return list;
}

async function gen(prod) {
  const out = path.join(OUT, prod.id + '.jpg');
  if (fs.existsSync(out) && fs.statSync(out).size > 5000) return true;
  const prompt = `professional e-commerce product photo of ${prod.name}, ${prod.description}, clean white studio background, soft shadows, high detail, realistic, centered`;
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=768&height=768&nologo=true&seed=${prod.id.length * 9973}`;
  for (let a = 0; a < RETRIES; a++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('http ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 5000) throw new Error('too small ' + buf.length);
      fs.writeFileSync(out, buf);
      console.log('OK', prod.id, buf.length);
      return true;
    } catch (e) {
      console.log('retry', prod.id, a + 1, e.message.slice(0, 40));
      await new Promise((r) => setTimeout(r, 2000 + a * 1500));
    }
  }
  console.log('FAIL', prod.id);
  return false;
}

async function worker(queue, results) {
  while (queue.length) {
    const prod = queue.shift();
    results[prod.id] = await gen(prod);
  }
}

(async () => {
  const products = loadProducts();
  const queue = [...products];
  const results = {};
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(queue, results)));
  const ok = Object.values(results).filter(Boolean).length;
  console.log(`\nDONE ${ok}/${products.length} generated -> ${OUT}`);
})();
