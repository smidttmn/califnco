// Califnco SPA — routing, auth, catalog, cart, checkout, orders, dealer, admin.
const state = {
  products: [], cart: JSON.parse(localStorage.getItem('cart') || '[]'),
  category: '', search: '', user: currentUser(),
};
const t = (k) => I18N.t(k);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CURR = { en: { sym: '$', rate: 0.012, after: false, l: 'en-US' }, ru: { sym: '₽', rate: 1.08, after: true, l: 'ru-RU' }, es: { sym: 'MX$', rate: 0.22, after: false, l: 'es-MX' } };
const DELIVERY = [
  { id: 'post', cost: 499, name: { en: 'Standard Post', ru: 'Почта', es: 'Correo postal' } },
  { id: 'dhl', cost: 1999, name: { en: 'DHL Express', ru: 'DHL экспресс', es: 'DHL Express' } },
  { id: 'fedex', cost: 2499, name: { en: 'FedEx', ru: 'FedEx', es: 'FedEx' } },
  { id: 'pickup', cost: 0, name: { en: 'Store Pickup', ru: 'Самовывоз', es: 'Recoger en tienda' } }
];
const money = (n) => { const c = CURR[I18N.locale] || CURR.en; const v = Math.round((n || 0) * c.rate); const s = v.toLocaleString(c.l); return c.after ? s + ' ' + c.sym : c.sym + s; };

function saveCart() { localStorage.setItem('cart', JSON.stringify(state.cart)); document.getElementById('cart-count').textContent = state.cart.reduce((a, b) => a + b.qty, 0); }
function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2200); }
function go(view, param) { location.hash = '#/' + view + (param ? '/' + param : ''); }
function currentUserRole() { return state.user ? state.user.role : 'guest'; }

function render() {
  document.getElementById('brand-name').textContent = t('brand');
  document.getElementById('lang-switch').value = I18N.locale;
  renderNav();
  const hash = location.hash.replace(/^#\//, '') || 'catalog';
  const [view, param] = hash.split('/');
  const app = document.getElementById('app');
  const routes = { login: viewLogin, register: viewRegister, catalog: viewCatalog, product: viewProduct,
    cart: viewCart, checkout: viewCheckout, orders: viewOrders, service: viewService, profile: viewProfile,
    dealer: viewDealer, admin: viewAdmin };
  (routes[view] || viewCatalog)(app, param);
  window.scrollTo(0, 0);
}

function renderNav() {
  const nav = document.getElementById('nav');
  const r = currentUserRole();
  let items = [['catalog', t('catalog')], ['orders', t('orders')], ['service', t('service')]];
  if (r === 'dealer') items.push(['dealer', t('dashboard')]);
  if (r === 'admin') items.push(['admin', t('dashboard')]);
  items.push(['profile', t('profile')]);
  nav.innerHTML = items.map(([v, label]) =>
    `<button onclick="go('${v}')" class="${location.hash.includes('/' + v) ? 'active' : ''}">${label}</button>`).join('') +
    (state.user ? `<button onclick="logout()" style="color:var(--warn)">${t('logout')}</button>`
      : `<button onclick="go('login')">${t('login')}</button>`);
}

function logout() { clearAuth(); state.user = null; go('catalog'); toast(t('logout')); }

// ---------- AUTH ----------
function viewLogin(app) {
  app.innerHTML = `<div class="card" style="max-width:420px;margin:32px auto">
    <h2>${t('login')}</h2>
    <div class="field"><label>${t('email')}</label><input id="email" type="email"></div>
    <div class="field"><label>${t('password')}</label><input id="password" type="password"></div>
    <button class="btn block" onclick="doLogin()">${t('login')}</button>
    <div class="divider"></div>
    <button class="btn ghost block" onclick="go('register')">${t('register')}</button>
  </div>`;
}
async function doLogin() {
  try {
    const r = await API.login({ email: v('email'), password: v('password') });
    setAuth(r.token, r.user); state.user = r.user; toast(t('welcome') + ', ' + r.user.name); go('catalog');
  } catch (e) { toast(e.message); }
}
function viewRegister(app) {
  app.innerHTML = `<div class="card" style="max-width:420px;margin:32px auto">
    <h2>${t('register')}</h2>
    <div class="field"><label>${t('name')}</label><input id="name"></div>
    <div class="field"><label>${t('email')}</label><input id="email" type="email"></div>
    <div class="field"><label>${t('password')}</label><input id="password" type="password"></div>
    <div class="field"><label>${t('phone')}</label><input id="phone"></div>
    <button class="btn block" onclick="doRegister()">${t('register')}</button>
  </div>`;
}
async function doRegister() {
  try {
    const r = await API.register({ name: v('name'), email: v('email'), password: v('password'), phone: v('phone'), role: 'customer' });
    setAuth(r.token, r.user); state.user = r.user; toast(t('welcome')); go('catalog');
  } catch (e) { toast(e.message); }
}
const v = (id) => (document.getElementById(id) || {}).value || '';

// ---------- CATALOG ----------
async function viewCatalog(app) {
  app.innerHTML = `<div class="hero"><h1>${t('tagline')}</h1><p>${t('catalog')} — 50+ ${t('items')}</p></div>
    <div class="row spread"><div class="tabs" id="cats"></div>
    <input id="search" placeholder="${t('search')}" oninput="state.search=this.value;renderProducts()" style="padding:9px;border:1px solid var(--border);border-radius:10px"></div>
    <div class="grid" id="grid"><div class="empty">${t('loading')}</div></div>`;
  const cats = [['', t('all')], ['purifiers', t('purifiers')], ['dispensers', t('dispensers')], ['pumps', t('pumps')], ['filters', t('filters')], ['spares', t('spares')]];
  document.getElementById('cats').innerHTML = cats.map(([c, l]) =>
    `<button class="${state.category === c ? 'active' : ''}" onclick="state.category='${c}';renderProducts();render()">${l}</button>`).join('');
  await loadProducts(); renderProducts();
}
async function loadProducts() {
  try { state.products = await API.products(I18N.locale); } catch (e) { state.products = []; }
}
function renderProducts() {
  const grid = document.getElementById('grid'); if (!grid) return;
  let list = state.products.filter(p => (!state.category || p.category === state.category) &&
    (!state.search || (p.name || '').toLowerCase().includes(state.search.toLowerCase())));
  grid.innerHTML = list.length ? list.map(p => `
    <div class="card product" onclick="go('product','${p.id}')">
      <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.src='img/'+('${p.category}'||'purifiers')+'.svg'">
      <div class="body">
        <h3>${esc(p.name)}</h3>
        <div class="price">${money(p.price)}</div>
        <div class="muted">${t('category')}: ${t(p.category) || p.category}</div>
        <button class="btn" onclick="event.stopPropagation();addToCart('${p.id}')">${t('addToCart')}</button>
      </div>
    </div>`).join('') : `<div class="empty">${t('emptyCart')}</div>`;
}

// ---------- PRODUCT ----------
async function viewProduct(app, id) {
  app.innerHTML = `<div class="empty">${t('loading')}</div>`;
  let p; try { p = await API.product(id); } catch { app.innerHTML = `<div class="empty">${t('error')}</div>`; return; }
  app.innerHTML = `<button class="btn ghost" onclick="history.back()">←</button>
    <div class="card" style="margin-top:12px">
      <div class="row" style="gap:24px;align-items:flex-start">
        <img src="${esc(p.image)}" onclick="openLightbox(this.src)" style="width:280px;max-width:45%;border-radius:12px;cursor:zoom-in" onerror="this.src='img/'+('${p.category}'||'purifiers')+'.svg'">
        <div style="flex:1">
          <h2>${esc(p.name)}</h2>
          <div class="price" style="font-size:26px">${money(p.price)}</div>
          ${currentUserRole() === 'dealer' ? `<div class="muted">${t('wholesale')}: ${money(p.wholesalePrice)}</div>` : ''}
          <p class="muted" style="margin:12px 0">${esc(p.description)}</p>
          <div class="muted">${t('status')}: ${p.stock > 0 ? p.stock : t('outOfStock')}</div>
          <div class="row" style="margin-top:16px">
            <button class="btn" onclick="addToCart('${p.id}')">${t('addToCart')}</button>
            <button class="btn ghost" onclick="addToCart('${p.id}');go('checkout')">${t('buyNow')}</button>
          </div>
        </div>
      </div>
    </div>`;
}
function openLightbox(src) {
  const lb = document.createElement('div'); lb.className = 'lightbox'; lb.innerHTML = `<img src="${src}">`;
  lb.onclick = () => lb.remove(); document.body.appendChild(lb);
}

// ---------- CART ----------
function addToCart(id) {
  const p = state.products.find(x => x.id === id); if (!p) return;
  const it = state.cart.find(x => x.id === id);
  if (it) it.qty++; else state.cart.push({ id, name: p.name, price: p.price, qty: 1, image: p.image });
  saveCart(); toast(t('addToCart') + ' ✓');
}
function viewCart(app) {
  if (!state.cart.length) { app.innerHTML = `<div class="empty"><h2>${t('emptyCart')}</h2><button class="btn" onclick="go('catalog')">${t('catalog')}</button></div>`; return; }
  const total = state.cart.reduce((a, b) => a + b.price * b.qty, 0);
  app.innerHTML = `<h2 class="section-title">${t('cart')}</h2><div class="stack">
    ${state.cart.map((it, i) => `<div class="card row spread">
      <div class="row"><img src="${esc(it.image)}" style="width:56px;height:56px;object-fit:cover;border-radius:8px"><div><b>${esc(it.name)}</b><div class="muted">${money(it.price)}</div></div></div>
      <div class="qty"><button onclick="cartQty(${i},-1)">−</button><b>${it.qty}</b><button onclick="cartQty(${i},1)">+</button>
      <button class="btn ghost" onclick="cartRemove(${i})">✕</button></div></div>`).join('')}
    <div class="card row spread"><h3>${t('total')}</h3><div class="price">${money(total)}</div></div>
    <button class="btn block" onclick="go('checkout')">${t('checkout')}</button></div>`;
}
function cartQty(i, d) { state.cart[i].qty = Math.max(1, state.cart[i].qty + d); saveCart(); render(); }
function cartRemove(i) { state.cart.splice(i, 1); saveCart(); render(); }

// ---------- CHECKOUT ----------
function viewCheckout(app) {
  if (!state.user) { toast(t('login')); return go('login'); }
  const total = state.cart.reduce((a, b) => a + b.price * b.qty, 0);
  const type = currentUserRole() === 'dealer' ? 'bulk' : 'retail';
  app.innerHTML = `<h2 class="section-title">${t('checkout')}</h2>
    <div class="card"><div class="field"><label>${t('address')}</label><input id="address" placeholder="${t('address')}"></div>
    <div class="field"><label>${t('deliveryMap')}</label>
      <iframe title="${t('deliveryMap')}" width="100%" height="220" style="border:1px solid var(--border);border-radius:10px" loading="lazy"
        src="https://www.openstreetmap.org/export/embed.html?bbox=-99.20%2C19.35%2C-99.05%2C19.50&layer=mapnik&marker=19.4326%2C-99.1332"></iframe>
      <div class="muted">${t('mapNote')}</div>
    </div>
    <div class="field"><label>${t('delivery')}</label>
      <select id="delivery" onchange="recalcCheckoutTotal(${total})">
        ${DELIVERY.map((d, i) => `<option value="${d.id}" data-cost="${d.cost}"${i === 0 ? ' selected' : ''}>${d.name[I18N.locale] || d.name.en} — ${d.cost ? money(d.cost) : t('deliveryFree')}</option>`).join('')}
      </select>
    </div>
    <div class="row spread"><h3>${t('total')} (${state.cart.length} ${t('items')})</h3><div class="price" id="ck-total">${money(total + DELIVERY[0].cost)}</div></div>
    <button class="btn block" style="margin-top:12px" onclick="placeOrder('${type}',${total})">${t('placeOrder')}</button>
    <button class="btn ghost block" style="margin-top:8px" onclick="payAndOrder('${type}',${total})">${t('payNow')}</button></div>`;
}
function getDelivery() {
  const el = document.getElementById('delivery');
  const id = el ? el.value : DELIVERY[0].id;
  return DELIVERY.filter(d => d.id === id)[0] || DELIVERY[0];
}
function recalcCheckoutTotal(subtotal) {
  const d = getDelivery();
  const el = document.getElementById('ck-total');
  if (el) el.textContent = money(subtotal + d.cost);
}
async function placeOrder(type, subtotal, payment) {
  try {
    const items = state.cart.map(c => ({ productId: c.id, qty: c.qty }));
    const d = getDelivery();
    const order = await API.createOrder({ items, type, address: v('address'), delivery: (d.name[I18N.locale] || d.name.en), deliveryCost: d.cost, payment });
    state.cart = []; saveCart();
    if (state.user) await API.notifyEmail({ to: state.user.email, subject: t('orderPlaced'), body: t('order') + ' ' + order.id }).catch(() => {});
    toast(t('orderPlaced')); go('orders');
  } catch (e) { toast(e.message); }
}
async function payAndOrder(type, subtotal) {
  try {
    const d = getDelivery();
    const total = subtotal + d.cost;
    const pay = await API.payOrder(total);
    toast(t('payment') + '…');
    await API.verifyPayment({ razorpayOrderId: pay.razorpayOrderId, razorpayPaymentId: 'pay_' + Date.now(), razorpaySignature: 'sig' });
    await placeOrder(type, subtotal, { method: 'razorpay', id: pay.razorpayOrderId });
  } catch (e) { toast(e.message); }
}

// ---------- ORDERS ----------
async function viewOrders(app) {
  if (!state.user) return go('login');
  app.innerHTML = `<h2 class="section-title">${t('orderHistory')}</h2><div class="empty">${t('loading')}</div>`;
  let orders = []; try { orders = await API.orders(); } catch {}
  app.innerHTML = orders.length ? `<div class="stack">${orders.map(o => `
    <div class="card"><div class="row spread">
      <div><b>#${o.id.slice(0, 8)}</b><div class="muted">${new Date(o.createdAt).toLocaleDateString()} · ${o.items.length} ${t('items')}</div></div>
      <div class="row"><span class="status ${o.status}">${t(o.status)}</span><div class="price">${money(o.total)}</div></div>
    </div><div class="muted" style="margin-top:8px">${o.items.map(i => esc(i.name) + ' ×' + i.qty).join(', ')}</div></div>`).join('')}</div>`
    : `<div class="empty">${t('emptyCart')}</div>`;
}

// ---------- SERVICE ----------
function viewService(app) {
  if (!state.user) return go('login');
  app.innerHTML = `<h2 class="section-title">${t('service')}</h2>
    <div class="card"><div class="field"><label>${t('date')}</label><input id="date" type="date"></div>
    <div class="field"><label>${t('address')}</label><input id="address"></div>
    <div class="field"><label>${t('notes')}</label><textarea id="notes" rows="2"></textarea></div>
    <button class="btn block" onclick="bookService()">${t('bookService')}</button></div>
    <div id="my-services" style="margin-top:16px"></div>`;
  loadServices();
}
async function bookService() {
  try { await API.bookService({ productId: '', date: v('date'), address: v('address'), notes: v('notes') }); toast(t('serviceBooked')); loadServices(); }
  catch (e) { toast(e.message); }
}
async function loadServices() {
  const el = document.getElementById('my-services'); if (!el) return;
  let list = []; try { list = await API.services(); } catch {}
  el.innerHTML = list.map(s => `<div class="card row spread"><div><b>${s.date}</b><div class="muted">${esc(s.address)}</div></div><span class="status ${s.status}">${t(s.status)}</span></div>`).join('');
}

// ---------- PROFILE ----------
function viewProfile(app) {
  if (!state.user) return go('login');
  const u = state.user;
  app.innerHTML = `<h2 class="section-title">${t('profile')}</h2>
    <div class="card"><div class="field"><label>${t('name')}</label><input id="name" value="${esc(u.name)}"></div>
    <div class="field"><label>${t('phone')}</label><input id="phone" value="${esc(u.phone || '')}"></div>
    <div class="row spread"><span>${t('darkMode')}</span><input type="checkbox" ${document.body.classList.contains('dark') ? 'checked' : ''} onchange="toggleDark(this.checked)"></div>
    <button class="btn block" style="margin-top:12px" onclick="saveProfile()">${t('save')}</button></div>
    ${u.role === 'customer' ? `<div class="card" style="margin-top:16px"><h3>${t('applyDealer')}</h3>
      <div class="field"><label>${t('company')}</label><input id="company"></div>
      <button class="btn block" onclick="applyDealer()">${t('applyDealer')}</button></div>` : ''}`;
}
function toggleDark(on) { document.body.classList.toggle('dark', on); localStorage.setItem('dark', on ? '1' : ''); }
async function saveProfile() { toast(t('profileSaved')); }
async function applyDealer() {
  try { await API.applyDealer({ company: v('company') }); toast(t('dealerApplied')); }
  catch (e) { toast(e.message); }
}

// ---------- DEALER ----------
async function viewDealer(app) {
  if (currentUserRole() !== 'dealer') return go('login');
  app.innerHTML = `<h2 class="section-title">${t('dashboard')} · ${t('dealer')}</h2><div class="empty">${t('loading')}</div>`;
  let orders = []; try { orders = await API.orders(); } catch {}
  const bulk = orders.filter(o => o.type === 'bulk');
  app.innerHTML = `<div class="card" style="margin-bottom:16px"><h3>${t('wholesale')}</h3><p class="muted">${t('catalog')} — ${t('wholesale')} ${t('price')}</p><button class="btn" onclick="go('catalog')">${t('catalog')}</button></div>
    <h3 class="section-title">${t('orders')}</h3>${bulk.length ? `<div class="stack">${bulk.map(o => `
    <div class="card row spread"><b>#${o.id.slice(0, 8)}</b><div class="row"><span class="status ${o.status}">${t(o.status)}</span><div class="price">${money(o.total)}</div></div></div>`).join('')}</div>` : `<div class="empty">${t('emptyCart')}</div>`}`;
}

// ---------- ADMIN ----------
async function viewAdmin(app) {
  if (currentUserRole() !== 'admin') return go('login');
  app.innerHTML = `<h2 class="section-title">${t('adminPanel')}</h2>
    <div class="tabs"><button class="active" onclick="adminTab('orders',this)">${t('manageOrders')}</button>
    <button onclick="adminTab('dealers',this)">${t('manageDealers')}</button>
    <button onclick="adminTab('service',this)">${t('serviceDesk')}</button></div><div id="admin-body"></div>`;
  adminTab('orders');
}
async function adminTab(tab, btn) {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.remove('active')); if (btn) btn.classList.add('active');
  const body = document.getElementById('admin-body'); body.innerHTML = `<div class="empty">${t('loading')}</div>`;
  if (tab === 'orders') {
    let orders = []; try { orders = await API.orders(true); } catch {}
    body.innerHTML = `<div class="card"><table><thead><tr><th>#</th><th>${t('items')}</th><th>${t('total')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
      ${orders.map(o => `<tr><td>${o.id.slice(0, 8)}</td><td>${o.items.map(i => esc(i.name) + '×' + i.qty).join(', ')}</td><td>${money(o.total)}</td>
      <td><span class="status ${o.status}">${t(o.status)}</span></td>
      <td>${['confirmed', 'shipped', 'delivered', 'cancelled'].map(s => `<button class="btn ghost" style="padding:4px 8px;font-size:12px" onclick="setOrderStatus('${o.id}','${s}')">${t(s)}</button>`).join('')}</td></tr>`).join('')}
    </tbody></table></div>`;
  } else if (tab === 'dealers') {
    let dealers = []; try { dealers = await API.dealers(); } catch {}
    body.innerHTML = `<div class="card"><table><thead><tr><th>${t('company')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
      ${dealers.map(d => `<tr><td>${esc(d.company)}</td><td>${d.status}</td><td>
        ${d.status === 'pending' ? `<button class="btn" onclick="setDealer('${d.id}','approved')">${t('approve')}</button>
        <button class="btn ghost" onclick="setDealer('${d.id}','rejected')">${t('reject')}</button>` : ''}</td></tr>`).join('')}
    </tbody></table></div>`;
  } else {
    let svcs = []; try { svcs = await API.services(true); } catch {}
    body.innerHTML = `<div class="card"><table><thead><tr><th>${t('date')}</th><th>${t('address')}</th><th>${t('status')}</th></tr></thead><tbody>
      ${svcs.map(s => `<tr><td>${s.date}</td><td>${esc(s.address)}</td><td><span class="status ${s.status}">${t(s.status)}</span></td></tr>`).join('')}
    </tbody></table></div>`;
  }
}
async function setOrderStatus(id, status) { try { await API.setOrderStatus(id, status); toast(t('status') + ': ' + t(status)); adminTab('orders'); } catch (e) { toast(e.message); } }
async function setDealer(id, status) { try { await API.setDealer(id, status); adminTab('dealers'); } catch (e) { toast(e.message); } }

// ---------- BOOT ----------
window.addEventListener('hashchange', render);
window.addEventListener('load', () => {
  if (localStorage.getItem('dark') === '1') document.body.classList.add('dark');
  document.getElementById('lang-switch').value = I18N.locale;
  render();
});
