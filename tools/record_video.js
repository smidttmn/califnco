// Final submission video — mandatory 3-step sync, live, one continuous recording:
//   1) Store/Mobile App: place an order (browse → cart → checkout: address + delivery + payment)
//   2) Admin Panel (Vercel): the same order appears automatically
//   3) Firebase Firestore: the corresponding database update
// Selectors use onclick handlers (language-independent). Run: node tools/record_video.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE || 'http://califnco.faceartstore.com';
const ADMIN = process.env.ADMIN || 'https://califnco-admin2.vercel.app';
const OUT = path.join(__dirname, '..', 'docs', 'video');
const CUST = { name: 'Demo Customer', email: 'demo.customer@califnco.com', password: 'demo1234', role: 'customer' };
const ADMINU = { email: 'demo.admin@califnco.com', password: 'demo1234' };

async function ensureAccount(u) {
  try { await fetch(BASE + '/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(u) }); } catch {}
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await ensureAccount(CUST);

  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN || '/home/smidt/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome', args: ['--no-sandbox', '--disable-dev-shm-usage', '--headless=new'] });
  const context = await browser.newContext({ viewport: { width: 1360, height: 860 }, recordVideo: { dir: OUT, size: { width: 1360, height: 860 } } });
  const page = await context.newPage();
  const wait = (ms) => page.waitForTimeout(ms);

  // ---- STEP 1: Store / Mobile App — place an order ----
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#catalog-grid .product', { timeout: 20000 });
  await wait(2200);
  await page.locator('#catalog-grid .product button[onclick*="__lcAdd"]').first().click();   // Add to cart
  await wait(900);
  await page.click('#cart-btn'); await wait(1000);                                            // open cart
  await page.locator('#store-overlay button[onclick*="__storeCheckout"]').first().click();     // proceed -> auth
  await wait(1000);
  await page.fill('#su-email', CUST.email); await page.fill('#su-pass', CUST.password);       // login (demo customer)
  await page.locator('#store-overlay button[onclick*="__storeAuthSubmit"]').first().click();
  await wait(1600);                                                                            // -> checkout opens (pendingCheckout)
  await page.fill('#ck-addr', '221B Baker Street'); await page.fill('#ck-city', 'Mumbai');
  const dhl = page.locator('input[name="ck-del"][value="dhl"]'); if (await dhl.count()) await dhl.click();
  await wait(300);
  await page.fill('#ck-cname', 'DEMO CUSTOMER'); await page.fill('#ck-cnum', '4111 1111 1111 1111'); await page.fill('#ck-cexp', '12/28'); await page.fill('#ck-ccvc', '123');
  await wait(500);
  await page.locator('#store-overlay button[onclick*="__placeOrder"]').first().click();        // confirm & pay
  await wait(4200);                                                                            // order confirmation
  await page.screenshot({ path: path.join(OUT, 'step1-order-placed.png') });

  // ---- STEP 2: Admin Panel (Vercel) — order appears automatically ----
  await page.goto(ADMIN, { waitUntil: 'domcontentloaded' }); await wait(1800);
  await page.fill('#email', ADMINU.email); await page.fill('#password', ADMINU.password);
  await page.click('button.btn.block'); await wait(5200);
  await page.screenshot({ path: path.join(OUT, 'step2-admin-orders.png') });

  // ---- STEP 3: Firebase Firestore — the database update ----
  await page.goto(BASE + '/app/firestore.html', { waitUntil: 'domcontentloaded' }); await wait(5200);
  await page.screenshot({ path: path.join(OUT, 'step3-firestore.png') });
  await wait(2600);

  await context.close();
  await browser.close();

  const vids = fs.readdirSync(OUT).filter((f) => f.endsWith('.webm'));
  const latest = vids.map((f) => ({ f, t: fs.statSync(path.join(OUT, f)).mtimeMs })).sort((a, b) => b.t - a.t)[0];
  if (latest) {
    const final = path.join(OUT, 'califnco-submission-sync.webm');
    fs.renameSync(path.join(OUT, latest.f), final);
    console.log('VIDEO:', final, fs.statSync(final).size, 'bytes');
  }
  console.log('done — screenshots + video in', OUT);
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
