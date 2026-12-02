// Re-record the submission sync video on the NEW app UI (burger drawer, theming, brand icons).
//   1) Mobile App    : login -> browse -> add to cart -> checkout (address+delivery) -> place order -> orders
//   2) Admin Panel (Vercel): the same order appears automatically
//   3) Firebase Firestore : the database update
// All three hit the SAME backend. The califnco.faceartstore.com host is force-resolved to the
// live A record (45.39.255.12) because DNS has a dead second IP that makes ~50% of requests hang.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE || 'https://califnco.faceartstore.com';
const ADMIN = process.env.ADMIN || 'https://califnco-admin2.vercel.app';
const RESOLVE = process.env.RESOLVE || '45.39.255.12'; // live A record of califnco.faceartstore.com
const OUT = path.join(__dirname, '..', 'docs', 'video');
const CUST = { name: 'Demo Customer', email: 'demo.customer@califnco.com', password: 'demo1234', role: 'customer' };
const ADMINU = { email: 'demo.admin@califnco.com', password: 'demo1234' };

async function ensureAccount(u) {
  try { await fetch(BASE + '/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(u) }); } catch {}
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await ensureAccount(CUST);

  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_BIN || '/home/smidt/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--headless=new',
      `--host-resolver-rules=MAP califnco.faceartstore.com ${RESOLVE}`],
  });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: OUT, size: { width: 1280, height: 800 } } });
  const page = await ctx.newPage();
  const wait = (ms) => page.waitForTimeout(ms);

  // ---- STEP 1: Mobile App — place an order ----
  await page.goto(BASE + '/app/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#grid .product', { timeout: 30000 });
  await wait(1300);
  await page.evaluate(() => (window.location.hash = '#/login'));
  await wait(700);
  await page.fill('#email', CUST.email);
  await page.fill('#password', CUST.password);
  await page.locator('button[onclick*="submitAuth"]').first().click();
  await wait(2200);
  await page.waitForSelector('#grid .product', { timeout: 20000 });
  await wait(500);
  await page.locator('#grid .product button[onclick*="addToCart"]').first().click();
  await wait(900);
  await page.click('#cart-btn');
  await wait(900);
  await page.locator('button[onclick*="checkout"]').first().click();
  await wait(900);
  await page.fill('#address', '221B Baker Street');
  await page.fill('#city', 'Mumbai');
  await page.selectOption('#delivery', 'dhl').catch(() => {});
  await wait(400);
  await page.locator('button[onclick*="placeOrder"]').first().click();
  await wait(4000);
  await page.screenshot({ path: path.join(OUT, 'v2-step1-order.png') });

  // ---- STEP 2: Admin Panel (Vercel) — the order appears ----
  await page.goto(ADMIN, { waitUntil: 'domcontentloaded' });
  await wait(1600);
  await page.fill('#email', ADMINU.email);
  await page.fill('#password', ADMINU.password);
  await page.click('button.btn.block');
  await wait(7000);
  await page.screenshot({ path: path.join(OUT, 'v2-step2-admin.png') });

  // ---- STEP 3: Firebase Firestore — the DB update ----
  await page.goto(BASE + '/app/firestore.html', { waitUntil: 'domcontentloaded' });
  await wait(6000);
  await page.screenshot({ path: path.join(OUT, 'v2-step3-firestore.png') });
  await wait(2200);

  await ctx.close();
  await browser.close();

  const vids = fs.readdirSync(OUT).filter((f) => f.endsWith('.webm'));
  const latest = vids.map((f) => ({ f, t: fs.statSync(path.join(OUT, f)).mtimeMs })).sort((a, b) => b.t - a.t)[0];
  if (latest) {
    const final = path.join(OUT, 'califnco-submission-sync-v2.webm');
    fs.renameSync(path.join(OUT, latest.f), final);
    console.log('VIDEO', final, fs.statSync(final).size, 'bytes');
  }
  console.log('done');
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
