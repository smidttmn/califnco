/* Landing catalog — loads the full Califnco catalog onto the main page (unified
   with the store). Filters by category, add-to-cart shares the SAME localStorage
   cart as the store (/app/), product click opens the store product view. */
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
    view: { en: 'View', ru: 'Открыть', es: 'Ver' },
    items: { en: 'items', ru: 'товаров', es: 'artículos' }
  };
  function loc() { try { return localStorage.getItem('locale') || 'en'; } catch (e) { return 'en'; } }
  function t(o) { return (o && (o[loc()] || o.en)) || ''; }
  function money(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&', '<': '<', '>': '>', '"': '"' }[c]; }); }

  var state = { products: [], category: '' };

  function cart() { try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch (e) { return []; } }
  function saveCart(c) { try { localStorage.setItem('cart', JSON.stringify(c)); } catch (e) {} }
  function addToCart(id) {
    var p = state.products.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var c = cart(); var found = c.filter(function (x) { return x.id === id; })[0];
    if (found) found.qty++; else c.push({ id: p.id, name: p.name, price: p.price, qty: 1, image: p.image });
    saveCart(c);
    toast(t(LBL.add) + ' ✓');
  }
  function toast(msg) {
    var el = document.getElementById('lc-toast');
    if (!el) { el = document.createElement('div'); el.id = 'lc-toast'; el.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#062B3A;color:#fff;padding:12px 20px;border-radius:12px;z-index:200;transition:opacity .3s;opacity:0'; document.body.appendChild(el); }
    el.textContent = msg; el.style.opacity = '1';
    setTimeout(function () { el.style.opacity = '0'; }, 1800);
  }

  function render() {
    var grid = document.getElementById('catalog-grid');
    if (!grid) return;
    // filters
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
      return '<article class="product reveal in" onclick="location.href=\'/app/#/product/' + esc(p.id) + '\'" style="cursor:pointer">' +
        '<div class="product__art"><img class="product__img" src="/app/' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'img/landing-product-1.jpg\'"></div>' +
        '<h3 class="product__name">' + esc(p.name) + '</h3>' +
        '<div class="product__row"><span class="product__price">' + money(p.price) + '</span>' +
        '<button class="btn btn--dark btn--sm" type="button" onclick="event.stopPropagation();window.__lcAdd(\'' + esc(p.id) + '\')">' + t(LBL.add) + '</button></div>' +
        '</article>';
    }).join('');
  }

  window.__lcAdd = addToCart;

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
  // re-render on locale change (the i18n module toggles html lang / localStorage)
  var mo = new MutationObserver(function () { render(); });
  document.addEventListener('DOMContentLoaded', function () {
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  });
})();
