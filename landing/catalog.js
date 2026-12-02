/* Landing catalog — full store on the main page. Cards are always visible (no
   reveal-gate), clicking a product opens an in-page modal (stays on /), add-to-cart
   shares the SAME localStorage cart as the store (/app/). */
(function () {
  var API = '/api';
  var CATS = [
    ['', { en: 'All', ru: 'Все', es: 'Todo' }],
    ['purifiers', { en: 'Purifiers', ru: 'Фильтры', es: 'Purificadores' }],
    ['dispensers', { en: 'Dispensers', ru: 'Диспенсеры', es: 'Dispensadores' }],
    ['pumps', { en: 'Pumps', ru: 'Насосы', es: 'Bombas' }],
    ['filters', { en: 'Filters', ru: 'Картриджи', es: 'Filtros' }],
    ['spares', { en: 'Spares', ru: 'Запчасти', es: 'Refacciones' }]
  ];
  var LBL = {
    add: { en: 'Add to cart', ru: 'В корзину', es: 'Agregar' },
    buy: { en: 'Buy now', ru: 'Купить сейчас', es: 'Comprar' },
    qty: { en: 'Qty', ru: 'Кол-во', es: 'Cant.' },
    close: { en: 'Close', ru: 'Закрыть', es: 'Cerrar' },
    items: { en: 'items', ru: 'товаров', es: 'artículos' },
    cat: { en: 'Category', ru: 'Категория', es: 'Categoría' },
    inStock: { en: 'In stock', ru: 'В наличии', es: 'Disponible' },
    outOfStock: { en: 'Out of stock', ru: 'Нет в наличии', es: 'Agotado' },
    checkout: { en: 'Checkout', ru: 'Оформить заказ', es: 'Pagar' },
    viewCart: { en: 'View cart', ru: 'Корзина', es: 'Carrito' }
  };
  function detectLocale() {
    var saved = null;
    try { saved = localStorage.getItem('califnco-locale') || localStorage.getItem('locale'); } catch (e) {}
    if (saved) return saved.indexOf('es') === 0 ? 'es' : (saved.indexOf('ru') === 0 ? 'ru' : 'en');
    var langs = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < langs.length; i++) { var l = String(langs[i]).toLowerCase(); if (l.indexOf('ru') === 0) return 'ru'; if (l.indexOf('es') === 0) return 'es'; }
    return 'en';
  }
  function loc() { return detectLocale(); }
  function t(o) { return (o && (o[loc()] || o.en)) || ''; }
  var CURR = { en: { sym: '$', rate: 0.012, after: false, l: 'en-US' }, ru: { sym: '₽', rate: 1.08, after: true, l: 'ru-RU' }, es: { sym: 'MX$', rate: 0.22, after: false, l: 'es-MX' } };
  function money(n) { var c = CURR[loc()] || CURR.en; var v = Math.round((n || 0) * c.rate); var s = v.toLocaleString(c.l); return c.after ? s + ' ' + c.sym : c.sym + s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&', '<': '<', '>': '>', '"': '"' }[c]; }); }
  function catLabel(c) { for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === c) return t(CATS[i][1]); return c; }

  var state = { products: [], category: '' };

  function cart() { try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch (e) { return []; } }
  function saveCart(c) { try { localStorage.setItem('cart', JSON.stringify(c)); } catch (e) {} }
  function addToCart(id, qty) {
    qty = qty || 1;
    var p = state.products.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var c = cart(); var found = c.filter(function (x) { return x.id === id; })[0];
    if (found) found.qty += qty; else c.push({ id: p.id, name: p.name, price: p.price, qty: qty, image: p.image });
    saveCart(c); updateCartBadge();
    toast(t(LBL.add) + ' ✓');
  }
  function updateCartBadge() {
    var n = cart().reduce(function (a, b) { return a + b.qty; }, 0);
    ['lc-cart-count', 'cart-count'].forEach(function (id) { var el = document.getElementById(id); if (el) el.textContent = n; });
  }
  function toast(msg) {
    var el = document.getElementById('lc-toast');
    if (!el) { el = document.createElement('div'); el.id = 'lc-toast'; el.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#062B3A;color:#fff;padding:12px 22px;border-radius:12px;z-index:300;transition:opacity .3s;opacity:0;font-family:Outfit,sans-serif'; document.body.appendChild(el); }
    el.textContent = msg; el.style.opacity = '1';
    setTimeout(function () { el.style.opacity = '0'; }, 1800);
  }

  // ---- product detail modal (in-page, stays on /) ----
  function openModal(id) {
    var p = state.products.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    closeModal();
    var wrap = document.createElement('div');
    wrap.id = 'lc-modal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:250;display:flex;align-items:center;justify-content:center;padding:20px';
    wrap.innerHTML =
      '<div id="lc-backdrop" style="position:absolute;inset:0;background:rgba(6,43,58,.55);backdrop-filter:blur(3px)"></div>' +
      '<div class="lc-modal-card" style="position:relative;background:#fff;border-radius:20px;max-width:820px;width:100%;max-height:90vh;overflow:auto;display:flex;gap:24px;padding:24px;box-shadow:0 30px 80px rgba(6,43,58,.35);font-family:Outfit,sans-serif;color:#062B3A">' +
        '<button id="lc-close" aria-label="close" style="position:absolute;top:12px;right:14px;background:none;border:none;font-size:26px;cursor:pointer;color:#3E6B7A;line-height:1">×</button>' +
        '<div style="flex:0 0 46%"><img src="/app/' + esc(p.image) + '" alt="' + esc(p.name) + '" style="width:100%;border-radius:14px;background:#e2e8f0" onerror="this.onerror=null;this.src=\'img/landing-product-1.jpg\'"></div>' +
        '<div style="flex:1;min-width:0">' +
          '<div class="muted" style="font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#3E6B7A">' + esc(catLabel(p.category)) + '</div>' +
          '<h2 style="font-family:Fraunces,serif;font-size:28px;margin:6px 0 10px;line-height:1.15">' + esc(p.name) + '</h2>' +
          '<div style="font-family:Fraunces,serif;font-size:30px;font-weight:700;color:#0B3B4D;margin-bottom:12px">' + money(p.price) + '</div>' +
          '<p style="color:#3E6B7A;line-height:1.6;margin-bottom:16px">' + esc(p.description || '') + '</p>' +
          '<div style="font-size:13px;color:' + (p.stock > 0 ? '#16a34a' : '#dc2626') + ';margin-bottom:16px">' + (p.stock > 0 ? t(LBL.inStock) + ' · ' + p.stock : t(LBL.outOfStock)) + '</div>' +
          '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">' +
            '<div style="display:flex;align-items:center;gap:10px;border:1px solid #D6E7EC;border-radius:12px;padding:6px 10px">' +
              '<button id="lc-minus" style="width:30px;height:30px;border:none;background:#EAF3F5;border-radius:8px;cursor:pointer;font-size:18px">−</button>' +
              '<b id="lc-qty" style="min-width:22px;text-align:center">1</b>' +
              '<button id="lc-plus" style="width:30px;height:30px;border:none;background:#EAF3F5;border-radius:8px;cursor:pointer;font-size:18px">+</button>' +
            '</div>' +
            '<button id="lc-add" class="btn btn--primary" style="background:#0B3B4D;color:#fff;border:none;padding:13px 22px;border-radius:12px;font-weight:600;cursor:pointer">' + t(LBL.add) + '</button>' +
            '<button id="lc-buy" class="btn" style="background:#21C0CE;color:#062B3A;border:none;padding:13px 22px;border-radius:12px;font-weight:600;cursor:pointer">' + t(LBL.buy) + '</button>' +
          '</div>' +
          '<div style="margin-top:18px"><a href="#" onclick="window.__storeCart&&window.__storeCart();return false" style="color:#0B3B4D;font-weight:600;text-decoration:underline">→ ' + t(LBL.viewCart) + ' / ' + t(LBL.checkout) + '</a></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    document.body.style.overflow = 'hidden';
    var qty = 1;
    function setQ(q) { qty = Math.max(1, q); document.getElementById('lc-qty').textContent = qty; }
    document.getElementById('lc-minus').onclick = function () { setQ(qty - 1); };
    document.getElementById('lc-plus').onclick = function () { setQ(qty + 1); };
    document.getElementById('lc-add').onclick = function () { addToCart(id, qty); };
    document.getElementById('lc-buy').onclick = function () { addToCart(id, qty); closeModal(); if (window.__storeCheckout) window.__storeCheckout(); };
    document.getElementById('lc-close').onclick = closeModal;
    document.getElementById('lc-backdrop').onclick = closeModal;
  }
  function closeModal() {
    var m = document.getElementById('lc-modal');
    if (m) m.remove();
    document.body.style.overflow = '';
  }
  window.__lcOpen = openModal;

  function render() {
    var grid = document.getElementById('catalog-grid');
    if (!grid) return;
    var fh = document.getElementById('catalog-filters');
    if (fh) {
      fh.innerHTML = CATS.map(function (c) {
        return '<button class="chip' + (state.category === c[0] ? ' chip--on' : '') + '" data-cat="' + c[0] + '" style="cursor:pointer">' + esc(t(c[1])) + '</button>';
      }).join('') + ' <span class="muted" style="margin-left:8px">' + state.products.length + ' ' + t(LBL.items) + '</span>';
      fh.querySelectorAll('[data-cat]').forEach(function (b) {
        b.addEventListener('click', function () { state.category = b.getAttribute('data-cat'); render(); });
      });
    }
    var list = state.products.filter(function (p) { return !state.category || p.category === state.category; });
    grid.innerHTML = list.map(function (p) {
      return '<article class="product" onclick="window.__lcOpen(\'' + esc(p.id) + '\')" style="cursor:pointer">' +
        '<div class="product__art"><img class="product__img" src="/app/' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'img/landing-product-1.jpg\'"></div>' +
        '<h3 class="product__name">' + esc(p.name) + '</h3>' +
        '<div class="product__price-row"><span class="product__price">' + money(p.price) + '</span></div>' +
        '<div class="product__actions">' +
          '<button class="btn btn--dark btn--sm" type="button" onclick="event.stopPropagation();window.__lcAdd(\'' + esc(p.id) + '\')">' + t(LBL.add) + '</button>' +
          '<button class="btn btn--primary btn--sm" type="button" onclick="event.stopPropagation();window.__lcBuy(\'' + esc(p.id) + '\')">' + t(LBL.buy) + '</button>' +
        '</div>' +
        '</article>';
    }).join('');
    updateCartBadge();
  }

  window.__lcAdd = function (id) { addToCart(id, 1); };
  window.__lcBuy = function (id) { addToCart(id, 1); if (window.__storeCheckout) window.__storeCheckout(); else openModal(id); };
  window.__lcRefresh = function () { boot(); };

  function boot() {
    fetch(API + '/products?locale=' + loc()).then(function (r) { return r.json(); }).then(function (prods) {
      state.products = prods || [];
      render();
    }).catch(function () {
      var grid = document.getElementById('catalog-grid');
      if (grid) grid.innerHTML = '<p class="muted">Catalog loading…</p>';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
})();
