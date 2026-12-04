/* Califnco — mobile app (SPA). Native-feel: burger drawer, theme (auto+manual),
   login/register choice, catalog/cart/checkout/orders/dealer/admin. */
const state = {
  products: [], cart: JSON.parse(localStorage.getItem('cart') || '[]'),
  category: '', search: '', user: JSON.parse(localStorage.getItem('user') || 'null'),
};
const t = (k) => I18N.t(k);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&', '<': '<', '>': '>', '"': '"' }[c]));
const v = (id) => (document.getElementById(id) || {}).value || '';

/* currency: EN=USD$, RU=RUB₽, ES=Mexican Peso (MX$) */
const CURR = { en: { sym: '$', rate: 0.012, after: false, l: 'en-US' }, ru: { sym: '₽', rate: 1.08, after: true, l: 'ru-RU' }, es: { sym: 'MX$', rate: 0.22, after: false, l: 'es-MX' } };
function money(n) { const c = CURR[I18N.locale] || CURR.en; const val = Math.round((n || 0) * c.rate); const s = val.toLocaleString(c.l); return c.after ? s + ' ' + c.sym : c.sym + s; }

/* ---------- THEME (auto from phone + manual toggle) ---------- */
function applyTheme(mode) {
  if (mode === 'dark' || mode === 'light') document.documentElement.setAttribute('data-theme', mode);
  else document.documentElement.removeAttribute('data-theme');
  const tg = document.getElementById('theme-toggle');
  const dark = mode === 'dark' || (!mode && matchMedia('(prefers-color-scheme: dark)').matches);
  if (tg) tg.checked = dark;
}
function setTheme(mode) { localStorage.setItem('theme', mode); applyTheme(mode); }
function initTheme() { applyTheme(localStorage.getItem('theme') || ''); }

/* ---------- BURGER MENU ---------- */
function toggleMenu(open) {
  document.getElementById('drawer').classList.toggle('open', open);
  document.getElementById('drawer-backdrop').classList.toggle('open', open);
}
function renderDrawer() {
  const u = state.user;
  const items = [
    ['catalog', '🏠', t('catalog')], ['cart', '🛒', t('cart')], ['orders', '📦', t('orders')],
    ['service', '🛠️', t('service')], ['profile', '👤', t('profile')],
  ];
  if (u && u.role === 'dealer') items.push(['dealer', '🤝', t('dashboard')]);
  if (u && u.role === 'admin') items.push(['admin', '⚙️', t('adminPanel')]);
  document.getElementById('drawer-nav').innerHTML = items.map(([route, ico, label]) =>
    `<button onclick="toggleMenu(false);go('${route}')"><span class="ico">${ico}</span>${label}</button>`).join('');
  document.getElementById('drawer-user').textContent = u ? (u.name + ' · ' + u.email) : t('tagline');
  document.querySelectorAll('#lang-seg button').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === I18N.locale);
    b.onclick = () => { I18N.set(b.dataset.lang); renderDrawer(); toggleMenu(false); render(); };
  });
  const auth = document.getElementById('drawer-auth');
  auth.innerHTML = u
    ? `<button class="btn ghost block" onclick="logout()" style="margin-top:10px">${t('logout')}</button>`
    : `<button class="btn block" onclick="toggleMenu(false);go('auth')" style="margin-top:10px">${t('login')} / ${t('register')}</button>`;
}
function logout() { clearAuth(); state.user = null; renderDrawer(); toggleMenu(false); go('catalog'); toast(t('logout')); }
function updateCartBadge() { const el = document.getElementById('cart-count'); if (el) el.textContent = state.cart.reduce((a, b) => a + b.qty, 0); }

/* ---------- helpers ---------- */
function saveCart() { localStorage.setItem('cart', JSON.stringify(state.cart)); updateCartBadge(); }
function go(view, param) { location.hash = '#/' + view + (param ? '/' + param : ''); }
function setAuth(tk, u) { localStorage.setItem('token', tk); localStorage.setItem('user', JSON.stringify(u)); state.user = u; }
function clearAuth() { localStorage.removeItem('token'); localStorage.removeItem('user'); }
function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2000); }

/* ---------- ROUTER ---------- */
function render() {
  renderDrawer();
  const hash = location.hash.replace(/^#\//, '') || 'catalog';
  const [view, param] = hash.split('/');
  const app = document.getElementById('app');
  const routes = { catalog: viewCatalog, product: viewProduct, cart: viewCart, checkout: viewCheckout,
    orders: viewOrders, service: viewService, profile: viewProfile, dealer: viewDealer, admin: viewAdmin,
    auth: () => viewAuth(app, 'login'), login: () => viewAuth(app, 'login'), register: () => viewAuth(app, 'register') };
  (routes[view] || viewCatalog)(app, param);
  window.scrollTo(0, 0);
}

/* ---------- AUTH (login / register — client's choice) ---------- */
function viewAuth(app, mode) {
  const isReg = mode === 'register';
  app.innerHTML = `
    <div class="hero"><h1>${t('welcome')}</h1><p>${t('tagline')}</p></div>
    <div class="card">
      <div class="seg" style="margin-bottom:16px">
        <button class="${!isReg ? 'active' : ''}" onclick="go('login')">${t('login')}</button>
        <button class="${isReg ? 'active' : ''}" onclick="go('register')">${t('register')}</button>
      </div>
      ${isReg ? `<div class="field"><label>${t('name')}</label><input id="name"></div>` : ''}
      <div class="field"><label>${t('email')}</label><input id="email" type="email"></div>
      <div class="field"><label>${t('password')}</label><input id="password" type="password"></div>
      ${isReg ? `<div class="field"><label>${t('phone')}</label><input id="phone"></div>` : ''}
      <div id="auth-err" style="color:var(--warn);min-height:16px;font-size:13px"></div>
      <button class="btn block" onclick="submitAuth(${isReg})">${isReg ? t('register') : t('login')}</button>
    </div>`;
}
async function submitAuth(isReg) {
  const err = document.getElementById('auth-err'); err.textContent = '';
  try {
    let r;
    if (isReg) {
      if (!v('name') || !v('email') || !v('password')) { err.textContent = t('required'); return; }
      r = await API.register({ name: v('name'), email: v('email'), password: v('password'), phone: v('phone'), role: 'customer' });
    } else {
      if (!v('email') || !v('password')) { err.textContent = t('required'); return; }
      r = await API.login({ email: v('email'), password: v('password') });
    }
    setAuth(r.token, r.user); renderDrawer(); toast(t('welcome') + ', ' + r.user.name); go('catalog');
  } catch (e) { err.textContent = e.message; }
}

/* ---------- CATALOG ---------- */
async function viewCatalog(app) {
  app.innerHTML = `
    <div class="hero"><h1>${t('tagline')}</h1><p>${t('catalog')} · 55 ${t('items')}</p></div>
    <div class="row" id="cats" style="margin-bottom:14px;flex-wrap:nowrap;overflow-x:auto"></div>
    <div class="grid" id="grid"><div class="muted" style="padding:30px;text-align:center">${t('loading')}</div></div>`;
  const cats = [['', t('all')], ['purifiers', t('purifiers')], ['dispensers', t('dispensers')], ['pumps', t('pumps')], ['filters', t('filters')], ['spares', t('spares')]];
  document.getElementById('cats').innerHTML = cats.map(([c, l]) =>
    `<button class="btn sm ${state.category === c ? '' : 'ghost'}" onclick="state.category='${c}';viewCatalog(document.getElementById('app'))">${l}</button>`).join('');
  // Cache-first (instant), then refresh with retry so a flaky API never leaves the catalog empty.
  if (!state.products.length) {
    try { const c = JSON.parse(localStorage.getItem('products_cache_' + I18N.locale) || '[]'); if (Array.isArray(c) && c.length) state.products = c; } catch (e) {}
  }
  renderProducts();
  await loadProducts();
}
async function loadProducts() {
  for (let i = 0; i < 4; i++) {
    try {
      const fresh = await API.products(I18N.locale);
      if (Array.isArray(fresh) && fresh.length) {
        state.products = fresh;
        try { localStorage.setItem('products_cache_' + I18N.locale, JSON.stringify(fresh)); } catch (e) {}
        renderProducts();
      }
      return;
    } catch (e) {
      if (i < 3) await new Promise(r => setTimeout(r, 900 * (i + 1)));
    }
  }
  renderProducts();
}
function renderProducts() {
  const grid = document.getElementById('grid'); if (!grid) return;
  const list = state.products.filter(p => (!state.category || p.category === state.category));
  if (!state.products.length) {
    grid.innerHTML = `<div class="muted" style="padding:30px;text-align:center">${t('loadError')}<br><button class="btn sm" style="margin-top:12px" onclick="loadProducts()">${t('retry')}</button></div>`;
    return;
  }
  grid.innerHTML = list.length ? list.map(p => `
    <div class="card product" onclick="go('product','${p.id}')">
      <img src="/app/${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.onerror=null;this.src='img/landing-product-1.jpg'">
      <h3>${esc(p.name)}</h3>
      <div class="row spread" style="margin-top:auto"><span class="price">${money(p.price)}</span>
      <button class="btn sm dark" onclick="event.stopPropagation();addToCart('${p.id}')">＋</button></div>
    </div>`).join('') : `<div class="muted" style="padding:30px;text-align:center">${t('emptyCart')}</div>`;
}

/* ---------- PRODUCT ---------- */
function viewProduct(app, id) {
  const p = state.products.find(x => x.id === id);
  if (!p) { app.innerHTML = `<div class="muted" style="padding:30px">${t('error')}</div>`; return; }
  app.innerHTML = `
    <button class="btn ghost sm" onclick="history.back()">←</button>
    <div class="card" style="margin-top:12px">
      <img src="/app/${esc(p.image)}" alt="${esc(p.name)}" style="width:100%;border-radius:12px" onerror="this.onerror=null;this.src='img/landing-product-1.jpg'">
      <div class="muted" style="margin:12px 0 4px;text-transform:uppercase;letter-spacing:.05em">${esc(p.category)}</div>
      <h2 style="margin:0 0 8px">${esc(p.name)}</h2>
      <div class="price" style="font-size:26px;margin-bottom:10px">${money(p.price)}</div>
      <p class="muted" style="line-height:1.6;margin-bottom:14px">${esc(p.description || '')}</p>
      <div class="row">
        <button class="btn" onclick="addToCart('${p.id}')">${t('addToCart')}</button>
        <button class="btn ghost" onclick="addToCart('${p.id}');go('checkout')">${t('buyNow')}</button>
      </div>
    </div>`;
}

/* ---------- CART / CHECKOUT / ORDERS ---------- */
function addToCart(id) {
  const p = state.products.find(x => x.id === id); if (!p) return;
  const it = state.cart.find(x => x.id === id);
  if (it) it.qty++; else state.cart.push({ id, name: p.name, price: p.price, qty: 1, image: p.image });
  saveCart(); toast(t('addToCart') + ' ✓');
}
function viewCart(app) {
  if (!state.cart.length) { app.innerHTML = `<div class="muted" style="padding:40px;text-align:center"><h2>${t('emptyCart')}</h2><button class="btn" style="margin-top:14px" onclick="go('catalog')">${t('catalog')}</button></div>`; return; }
  const total = state.cart.reduce((a, b) => a + b.price * b.qty, 0);
  app.innerHTML = `<h2 class="section-title">${t('cart')}</h2><div class="stack">
    ${state.cart.map((it, i) => `<div class="card row spread">
      <div class="row"><img src="/app/${esc(it.image)}" style="width:52px;height:52px;object-fit:cover;border-radius:8px"><div><b>${esc(it.name)}</b><div class="muted">${money(it.price)}</div></div></div>
      <div class="row"><button class="btn sm ghost" onclick="cartQty(${i},-1)">−</button><b>${it.qty}</b><button class="btn sm ghost" onclick="cartQty(${i},1)">+</button><button class="btn sm" style="background:var(--warn)" onclick="cartRemove(${i})">×</button></div></div>`).join('')}
    <div class="card row spread"><h3>${t('total')}</h3><div class="price">${money(total)}</div></div>
    <button class="btn block" onclick="go('checkout')">${t('checkout')}</button></div>`;
}
function cartQty(i, d) { state.cart[i].qty = Math.max(1, state.cart[i].qty + d); saveCart(); render(); }
function cartRemove(i) { state.cart.splice(i, 1); saveCart(); render(); }

function viewCheckout(app) {
  if (!state.user) { toast(t('login')); return go('login'); }
  const total = state.cart.reduce((a, b) => a + b.price * b.qty, 0);
  const type = state.user.role === 'dealer' ? 'bulk' : 'retail';
  app.innerHTML = `<h2 class="section-title">${t('checkout')}</h2>
    <div class="card">
      <div class="field"><label>${t('address')}</label><input id="address"></div>
      <div class="field"><label>${t('city')}</label><input id="city"></div>
      <div class="field"><label>${t('deliveryMap')}</label>
        <div id="map" style="height:230px;border-radius:12px;border:1px solid var(--border);background:var(--border)"></div>
        <div class="muted" style="margin-top:6px">🗺️ ${t('mapClick')}</div></div>
      <div class="field"><label>${t('delivery')}</label><select id="delivery">
        <option value="post">Standard Post · ${money(499)}</option>
        <option value="dhl">DHL Express · ${money(1999)}</option>
        <option value="fedex">FedEx · ${money(2499)}</option>
        <option value="pickup">${t('deliveryFree')} · ${money(0)}</option></select></div>
      <div class="field"><label>${t('payment')}</label>
        <div class="seg" id="pay-seg" style="margin-bottom:10px">
          <button class="active" data-pay="razorpay" onclick="setPay('razorpay')">${t('payNow')}</button>
          <button data-pay="cod" onclick="setPay('cod')">${t('payCod')}</button>
        </div>
        <div id="card-form">
          <div class="field"><label>${t('cardName')}</label><input id="cardName" placeholder="Demo Customer"></div>
          <div class="field"><label>${t('cardNum')}</label><input id="cardNum" placeholder="4111 1111 1111 1111"></div>
          <div class="row"><div class="field" style="flex:1"><label>${t('cardExp')}</label><input id="cardExp" placeholder="12/28"></div>
          <div class="field" style="flex:1"><label>${t('cardCvc')}</label><input id="cardCvc" placeholder="123"></div></div>
        </div>
      </div>
      <div class="row spread" style="margin:14px 0"><h3>${t('total')}</h3><div class="price">${money(total)}</div></div>
      <button class="btn block" id="pay-btn" onclick="placeOrder('${type}')">${t('confirm')}</button>
    </div>`;
  window.__pay = 'razorpay';
  initMap();
}
function setPay(m) {
  window.__pay = m;
  document.querySelectorAll('#pay-seg button').forEach(b => b.classList.toggle('active', b.dataset.pay === m));
  const cf = document.getElementById('card-form'); if (cf) cf.style.display = m === 'razorpay' ? '' : 'none';
  const pb = document.getElementById('pay-btn'); if (pb) pb.textContent = m === 'razorpay' ? t('confirm') : t('placeOrder');
}
async function initMap() {
  const host = document.getElementById('map'); if (!host) return;
  if (!window.L) {
    await new Promise((res) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
      const js = document.createElement('script'); js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; js.onload = res; js.onerror = res; document.head.appendChild(js);
    });
  }
  if (!window.L) return;
  const map = L.map('map').setView([19.076, 72.8777], 11);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map);
  const marker = L.marker([19.076, 72.8777], { draggable: true }).addTo(map);
  const onMove = async (latlng) => {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latlng.lat}&lon=${latlng.lng}`, { headers: { 'Accept-Language': I18N.locale } });
      const j = await r.json();
      const el = document.getElementById('address'); if (j && j.display_name && el) el.value = j.display_name;
      const c = document.getElementById('city'); if (j && j.address && c) c.value = j.address.city || j.address.town || j.address.state || c.value;
    } catch (e) {}
  };
  marker.on('dragend', () => onMove(marker.getLatLng()));
  map.on('click', (e) => { marker.setLatLng(e.latlng); onMove(e.latlng); });
  setTimeout(() => map.invalidateSize(), 200);
}
async function placeOrder(type) {
  if (!v('address') || !v('city')) { toast(t('required')); return; }
  try {
    const items = state.cart.map(c => ({ productId: c.id, qty: c.qty }));
    const method = window.__pay === 'cod' ? 'cod' : 'razorpay';
    let payment = { method };
    if (method === 'razorpay') {
      const total = state.cart.reduce((a, b) => a + b.price * b.qty, 0);
      const order = await API.payOrder(Math.round(total));
      const verify = await API.verifyPayment({ razorpayOrderId: order.razorpayOrderId, razorpayPaymentId: 'pay_mock_' + Date.now(), razorpaySignature: 'sig_mock', orderId: 'pending' });
      payment = { method: 'razorpay', razorpayOrderId: order.razorpayOrderId, mock: !!order.mock, paid: !!verify.success };
    }
    const created = await API.createOrder({ items, type, address: v('address') + ', ' + v('city'), delivery: v('delivery'), payment });
    const u = state.user || {};
    try { if (u.email) await API.notifyEmail({ to: u.email, subject: t('orderPlaced') + ' #' + String(created.id || '').slice(0, 8), body: t('total') + ': ' + money(state.cart.reduce((a, b) => a + b.price * b.qty, 0)) }); } catch (e) {}
    try { if (u.phone) await API.notifySms({ to: u.phone, message: t('orderPlaced') + ' Califnco #' + String(created.id || '').slice(0, 8) }); } catch (e) {}
    state.cart = []; saveCart();
    toast('✅ ' + t('emailSent') + ' · ' + t('smsSent'));
    setTimeout(() => go('orders'), 900);
  } catch (e) { toast(e.message); }
}
async function viewOrders(app) {
  if (!state.user) return go('login');
  app.innerHTML = `<h2 class="section-title">${t('orderHistory')}</h2><div class="muted">${t('loading')}</div>`;
  let orders = []; try { orders = await API.orders(); } catch (e) {}
  app.innerHTML = orders.length ? `<div class="stack">${orders.map(o => `
    <div class="card"><div class="row spread"><b>#${o.id.slice(0, 8)}</b><span class="status ${o.status}">${o.status}</span></div>
    <div class="muted" style="margin:6px 0">${new Date(o.createdAt).toLocaleDateString()} · ${o.items.length} ${t('items')}</div>
    <div class="row spread"><span class="muted">${o.items.map(i => esc(i.name) + '×' + i.qty).join(', ')}</span><b class="price">${money(o.total)}</b></div></div>`).join('')}</div>`
    : `<div class="muted" style="padding:30px;text-align:center">${t('noOrders')}</div>`;
}
function viewService(app) {
  if (!state.user) return go('login');
  app.innerHTML = `<h2 class="section-title">${t('service')}</h2>
    <div class="card"><div class="field"><label>${t('date')}</label><input id="date" type="date"></div>
    <div class="field"><label>${t('address')}</label><input id="address"></div>
    <div class="field"><label>${t('notes')}</label><textarea id="notes" rows="2"></textarea></div>
    <button class="btn block" onclick="toast(t('serviceBooked'))">${t('bookService')}</button></div>`;
}
function viewProfile(app) {
  if (!state.user) return go('login');
  const u = state.user;
  app.innerHTML = `<h2 class="section-title">${t('profile')}</h2>
    <div class="card"><div class="field"><label>${t('name')}</label><input id="name" value="${esc(u.name)}"></div>
    <div class="field"><label>${t('phone')}</label><input id="phone" value="${esc(u.phone || '')}"></div>
    <div class="field"><label>${t('address')}</label><input id="addr" value="${esc((u.addresses && u.addresses[0]) || '')}"></div>
    <button class="btn block" onclick="toast('✓ ${t('profileSaved')}')">${t('save')}</button></div>`;
}
function viewDealer(app) {
  if (!state.user || state.user.role !== 'dealer') return go('login');
  app.innerHTML = `<h2 class="section-title">🤝 ${t('dashboard')} · ${t('wholesale')}</h2>
    <div class="card"><div class="row spread"><div><b>${t('bulkOrder')}</b><div class="muted">${t('minQty')}: 5 · −15% ${t('wholesale')}</div></div><button class="btn sm" onclick="go('catalog')">＋</button></div>
      <div id="dealer-grid" class="grid" style="margin-top:12px"><div class="muted" style="padding:20px">${t('loading')}</div></div></div>
    <h2 class="section-title" style="margin-top:18px">${t('orderHistory')}</h2>
    <div id="dealer-orders"><div class="muted" style="padding:20px">${t('loading')}</div></div>`;
  (async () => {
    let list = state.products;
    if (!list.length) { try { list = await API.products(I18N.locale); state.products = list; } catch (e) {} }
    const grid = document.getElementById('dealer-grid');
    if (grid) grid.innerHTML = list.slice(0, 12).map(p => {
      const wp = Math.round(p.price * 0.85);
      return `<div class="card product">
        <img src="/app/${esc(p.image)}" alt="" onerror="this.onerror=null;this.src='img/landing-product-1.jpg'">
        <h3>${esc(p.name)}</h3>
        <div class="muted" style="text-decoration:line-through">${money(p.price)}</div>
        <div class="row spread" style="margin-top:auto"><span class="price">${money(wp)}</span>
        <button class="btn sm dark" onclick="addToCart('${p.id}')">＋</button></div>
      </div>`;
    }).join('') || `<div class="muted" style="padding:20px;text-align:center">${t('emptyCart')}</div>`;
    let orders = []; try { orders = await API.orders(); } catch (e) {}
    const oh = document.getElementById('dealer-orders');
    if (oh) oh.innerHTML = orders.length ? `<div class="stack">${orders.map(o => `
      <div class="card"><div class="row spread"><b>#${o.id.slice(0, 8)}</b><span class="status ${o.status}">${o.status}</span></div>
      <div class="muted" style="margin:6px 0">${new Date(o.createdAt).toLocaleDateString()} · ${o.items.length} ${t('items')} · ${o.type === 'bulk' ? t('bulkOrder') : t('customer')}</div>
      <div class="row spread"><span class="muted">${o.items.map(i => esc(i.name) + '×' + i.qty).join(', ')}</span><b class="price">${money(o.total)}</b></div></div>`).join('')}</div>`
      : `<div class="muted" style="padding:20px;text-align:center">${t('noOrders')}</div>`;
  })();
}
function viewAdmin(app) { if (!state.user || state.user.role !== 'admin') return go('login'); viewOrders(app); }

/* ---------- BOOT ---------- */
window.addEventListener('hashchange', render);
window.addEventListener('load', () => { initTheme(); updateCartBadge(); render(); });
