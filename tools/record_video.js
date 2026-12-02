// Record the SC1 submission video: place order in App -> appears in Admin -> shows in Firestore.
// One continuous Playwright recording (30-60s) against the live site.
// Run:  node tools/record_video.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE || 'http://califnco.faceartstore.com';
const OUT = path.join(__dirname, '..', 'docs', 'video');
const CUST = { name: 'Demo Customer', email: 'demo.customer@califnco.com', password: 'demo1234', role: 'customer' };
const ADMIN = { name: 'Demo Admin', email: 'demo.admin@califnco.com', password: 'demo1234', role: 'admin' };

async function ensureAccount(u) {
  try {
    await fetch(BASE + '/api/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(u),
    });
  } catch {}
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await ensureAccount(CUST);
  await ensureAccount(ADMIN);

  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_BIN || '/home/smidt/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--headless=new'],
  });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: OUT, size: { width: 1280, height: 720 } },
  });
  const page = await context.newPage();
  const wait = (ms) => page.waitForTimeout(ms);

  async function login(email, password) {
    await page.goto(BASE + '/app/#/login', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#email', { timeout: 15000 });
    await wait(500);
    await page.fill('#email', email);
    await page.fill('#password', password);
    await page.click('button.btn.block');
    await wait(1500);
    if (page.url().includes('#/login')) { await page.goto(BASE + '/app/#/catalog', { waitUntil: 'domcontentloaded' }); await wait(800); }
  }

  // ---- 1. Customer: add to cart + place order ----
  await login(CUST.email, CUST.password);
  await page.waitForSelector('.product', { timeout: 15000 });
  await wait(500);
  await page.locator('.product').first().locator('button.btn').first().click(); // Add to cart
  await wait(900);
  await page.click('#cart-btn');
  await wait(800);
  await page.getByRole('button', { name: /checkout|оформление|pagar/i }).first().click();
  await wait(800);
  await page.fill('#address', '221B Demo Street, Mumbai');
  await wait(400);
  await page.getByRole('button', { name: /place order|оформить заказ|realizar pedido/i }).first().click();
  await wait(4000); // order placed -> orders view (scenic)

  // ---- 2. Admin: order appears (live from Firestore) ----
  await page.evaluate(() => { localStorage.removeItem('token'); localStorage.removeItem('user'); });
  await login(ADMIN.email, ADMIN.password);
  await wait(800);
  // go to admin dashboard
  await page.evaluate(() => { location.hash = '#/admin'; });
  await wait(600);
  await page.evaluate(() => { window.render && window.render(); });
  await wait(1500);
  await page.screenshot({ path: path.join(OUT, 'admin-orders.png') });

  // ---- 3. Firestore viewer: show the raw document ----
  await page.goto(BASE + '/app/firestore.html', { waitUntil: 'domcontentloaded' });
  await wait(3500);
  await page.screenshot({ path: path.join(OUT, 'firestore-doc.png') });
  await wait(1500);

  await context.close();
  await browser.close();

  // rename the video
  const vids = fs.readdirSync(OUT).filter((f) => f.endsWith('.webm'));
  const latest = vids.map((f) => ({ f, t: fs.statSync(path.join(OUT, f)).mtimeMs })).sort((a, b) => b.t - a.t)[0];
  if (latest) {
    const final = path.join(OUT, 'califnco-sc1-flow.webm');
    fs.renameSync(path.join(OUT, latest.f), final);
    console.log('VIDEO:', final, fs.statSync(final).size, 'bytes');
  }
  console.log('screenshots + video in', OUT);
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
