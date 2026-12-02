/* Califnco Store — full purchase cycle + customer account, all on the main site (/).
   Sections: API · state · cart drawer · auth · checkout (address+payment) · order
   confirmation · account/LK (order history, profile). Reuses the shared localStorage
   cart with catalog.js. Design matches the landing (navy/aqua/Fraunces). */
(function () {
  'use strict';
  var API = '/api';
  var C = { navy: '#0B3B4D', navyD: '#062B3A', aqua: '#21C0CE', mist: '#F2F8F9', line: '#D6E7EC', muted: '#3E6B7A', ok: '#16a34a', warn: '#dc2626' };

  // ---------- i18n (subset used by the store) ----------
  var T = {
    en: { cart: 'Cart', checkout: 'Checkout', placeOrder: 'Place order', total: 'Total', empty: 'Your cart is empty', remove: 'Remove', login: 'Log in', register: 'Create account', logout: 'Log out', email: 'Email', password: 'Password', name: 'Full name', phone: 'Phone', address: 'Delivery address', city: 'City', payment: 'Payment', payCard: 'Card (Razorpay test)', payCod: 'Cash on delivery', cardName: 'Name on card', cardNum: 'Card number', cardExp: 'MM/YY', cardCvc: 'CVC', orderPlaced: 'Order placed!', orderNo: 'Order', thanks: 'Thank you for your purchase', viewOrders: 'View my orders', continue: 'Continue shopping', myOrders: 'My orders', myProfile: 'Profile', save: 'Save', status: 'Status', date: 'Date', items: 'items', account: 'Account', subtotal: 'Subtotal', delivery: 'Delivery', free: 'Free', proceed: 'Proceed to checkout', required: 'Please fill in all fields', orderHistory: 'Order history', noOrders: 'No orders yet', confirm: 'Confirm & pay', summary: 'Order summary', referTitle:'Invite friends', referDesc:'Share your link — you both get a reward', copy:'Copy', invited:'invited', referReward:'Bonus for you and your friend', copied:'Copied!' },
    ru: { cart: 'Корзина', checkout: 'Оформление', placeOrder: 'Оформить заказ', total: 'Итого', empty: 'Корзина пуста', remove: 'Убрать', login: 'Вход', register: 'Регистрация', logout: 'Выйти', email: 'Почта', password: 'Пароль', name: 'Имя', phone: 'Телефон', address: 'Адрес доставки', city: 'Город', payment: 'Оплата', payCard: 'Карта (Razorpay test)', payCOD: 'При получении', payCod: 'При получении', cardName: 'Имя на карте', cardNum: 'Номер карты', cardExp: 'ММ/ГГ', cardCvc: 'CVC', orderPlaced: 'Заказ оформлен!', orderNo: 'Заказ', thanks: 'Спасибо за покупку', viewOrders: 'Мои заказы', continue: 'Продолжить покупки', myOrders: 'Мои заказы', myProfile: 'Профиль', save: 'Сохранить', status: 'Статус', date: 'Дата', items: 'товаров', account: 'Кабинет', subtotal: 'Сумма', delivery: 'Доставка', free: 'Бесплатно', proceed: 'Перейти к оформлению', required: 'Заполните все поля', orderHistory: 'История заказов', noOrders: 'Заказов пока нет', confirm: 'Подтвердить и оплатить', summary: 'Ваш заказ', referTitle:'Пригласи друга', referDesc:'Поделись ссылкой — бонус получите и ты, и друг', copy:'Копировать', invited:'приглашено', referReward:'Бонус тебе и другу', copied:'Скопировано!' },
    es: { cart: 'Carrito', checkout: 'Pagar', placeOrder: 'Realizar pedido', total: 'Total', empty: 'Tu carrito está vacío', remove: 'Quitar', login: 'Iniciar sesión', register: 'Crear cuenta', logout: 'Cerrar sesión', email: 'Correo', password: 'Contraseña', name: 'Nombre completo', phone: 'Teléfono', address: 'Dirección de entrega', city: 'Ciudad', payment: 'Pago', payCard: 'Tarjeta (Razorpay test)', payCod: 'Contra reembolso', cardName: 'Nombre en la tarjeta', cardNum: 'Número de tarjeta', cardExp: 'MM/AA', cardCvc: 'CVC', orderPlaced: '¡Pedido realizado!', orderNo: 'Pedido', thanks: 'Gracias por tu compra', viewOrders: 'Mis pedidos', continue: 'Seguir comprando', myOrders: 'Mis pedidos', myProfile: 'Perfil', save: 'Guardar', status: 'Estado', date: 'Fecha', items: 'artículos', account: 'Cuenta', subtotal: 'Subtotal', delivery: 'Envío', free: 'Gratis', proceed: 'Ir a pagar', required: 'Completa todos los campos', orderHistory: 'Historial de pedidos', noOrders: 'Aún no hay pedidos', confirm: 'Confirmar y pagar', summary: 'Resumen del pedido', referTitle:'Invita amigos', referDesc:'Comparte tu enlace — ambos reciben una recompensa', copy:'Copiar', invited:'invitados', referReward:'Bono para ti y tu amigo', copied:'¡Copiado!' }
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
  function t(k) { var o = T[loc()] || T.en; return o[k] || T.en[k] || k; }
  var CURR = { en: { sym: '$', rate: 0.012, after: false, l: 'en-US' }, ru: { sym: '₽', rate: 1.08, after: true, l: 'ru-RU' }, es: { sym: 'MX$', rate: 0.22, after: false, l: 'es-MX' } };
  var DELIVERY = [
    { id: 'post', cost: 499, name: { en: 'Standard Post', ru: 'Почта', es: 'Correo postal' }, eta: { en: '5–7 days', ru: '5–7 дней', es: '5–7 días' } },
    { id: 'dhl', cost: 1999, name: { en: 'DHL Express', ru: 'DHL экспресс', es: 'DHL Express' }, eta: { en: '1–2 days', ru: '1–2 дня', es: '1–2 días' } },
    { id: 'fedex', cost: 2499, name: { en: 'FedEx', ru: 'FedEx', es: 'FedEx' }, eta: { en: '2–3 days', ru: '2–3 дня', es: '2–3 días' } },
    { id: 'pickup', cost: 0, name: { en: 'Store Pickup', ru: 'Самовывоз', es: 'Recoger en tienda' }, eta: { en: 'today', ru: 'сегодня', es: 'hoy' } }
  ];
  function money(n) { var c = CURR[loc()] || CURR.en; var v = Math.round((n || 0) * c.rate); var s = v.toLocaleString(c.l); return c.after ? s + ' ' + c.sym : c.sym + s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&', '<': '<', '>': '>', '"': '"' }[c]; }); }

  // ---------- state ----------
  function cart() { try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch (e) { return []; } }
  function saveCart(c) { localStorage.setItem('cart', JSON.stringify(c)); updateBadges(); }
  function user() { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch (e) { return null; } }
  function token() { return localStorage.getItem('token') || ''; }
  function setAuth(tk, u) { localStorage.setItem('token', tk); localStorage.setItem('user', JSON.stringify(u)); updateBadges(); }
  function clearAuth() { localStorage.removeItem('token'); localStorage.removeItem('user'); updateBadges(); }

  async function api(path, opt) {
    opt = opt || {};
    var headers = { 'Content-Type': 'application/json' };
    if (opt.auth !== false && token()) headers.Authorization = 'Bearer ' + token();
    var res = await fetch(API + path, { method: opt.method || 'GET', headers: headers, body: opt.body ? JSON.stringify(opt.body) : undefined });
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
    return data;
  }

  function updateBadges() {
    var n = cart().reduce(function (a, b) { return a + b.qty; }, 0);
    ['cart-count', 'lc-cart-count'].forEach(function (id) { var e = document.getElementById(id); if (e) e.textContent = n; });
    var acc = document.getElementById('acc-label'); if (acc) acc.textContent = user() ? (user().name || t('account')) : t('login');
  }

  function toast(msg) {
    var el = document.getElementById('lc-toast');
    if (!el) { el = document.createElement('div'); el.id = 'lc-toast'; el.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:' + C.navyD + ';color:#fff;padding:13px 22px;border-radius:12px;z-index:400;transition:opacity .3s;opacity:0;font-family:Outfit,sans-serif'; document.body.appendChild(el); }
    el.textContent = msg; el.style.opacity = '1'; setTimeout(function () { el.style.opacity = '0'; }, 2000);
  }

  // ---------- overlay shell ----------
  function overlay(inner, cls) {
    closeOverlay();
    var wrap = document.createElement('div');
    wrap.id = 'store-overlay';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:260;display:flex;justify-content:flex-end';
    wrap.innerHTML = '<div id="store-backdrop" style="position:absolute;inset:0;background:rgba(6,43,58,.55);backdrop-filter:blur(3px)"></div>' +
      '<div class="' + (cls || 'store-drawer') + '" style="position:relative;background:#fff;height:100%;width:' + (cls === 'store-modal' ? '100%;max-width:560px' : '420px') + ';overflow:auto;box-shadow:-20px 0 60px rgba(6,43,58,.3);font-family:Outfit,sans-serif;color:' + C.navyD + '"></div>';
    document.body.appendChild(wrap);
    document.body.style.overflow = 'hidden';
    wrap.querySelector('#store-backdrop').onclick = closeOverlay;
    var panel = wrap.querySelector('.store-drawer, .store-modal');
    panel.innerHTML = inner;
    return panel;
  }
  function closeOverlay() { var o = document.getElementById('store-overlay'); if (o) o.remove(); document.body.style.overflow = ''; }
  window.__storeClose = closeOverlay;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOverlay(); });

  var H = '<div style="display:flex;align-items:center;justify-content:space-between;padding:20px 22px;border-bottom:1px solid ' + C.line + ';position:sticky;top:0;background:#fff;z-index:2">';
  function head(title) { return H + '<h2 style="font-family:Fraunces,serif;font-size:22px;margin:0">' + title + '</h2><button onclick="__storeClose()" style="background:none;border:none;font-size:28px;cursor:pointer;color:' + C.muted + ';line-height:1">×</button></div>'; }

  // ---------- CART DRAWER ----------
  function openCart() {
    var items = cart();
    var total = items.reduce(function (a, b) { return a + b.price * b.qty; }, 0);
    var body;
    if (!items.length) {
      body = '<div style="padding:60px 24px;text-align:center;color:' + C.muted + '"><div style="font-size:48px">🛒</div><p style="margin:14px 0 20px">' + t('empty') + '</p><button class="btn btn--primary" onclick="__storeClose()" style="background:' + C.navy + ';color:#fff;border:none;padding:12px 22px;border-radius:12px;cursor:pointer">' + t('continue') + '</button></div>';
    } else {
      body = '<div style="padding:16px 22px;flex:1">' + items.map(function (it, i) {
        return '<div style="display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid ' + C.line + '">' +
          '<img src="/app/' + esc(it.image) + '" style="width:64px;height:64px;object-fit:cover;border-radius:10px;background:' + C.mist + '" onerror="this.onerror=null;this.src=\'img/landing-product-1.jpg\'">' +
          '<div style="flex:1;min-width:0"><div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(it.name) + '</div><div style="color:' + C.muted + ';font-size:13px">' + money(it.price) + '</div></div>' +
          '<div style="display:flex;align-items:center;gap:8px"><button onclick="__cartQty(' + i + ',-1)" style="width:28px;height:28px;border:1px solid ' + C.line + ';background:#fff;border-radius:8px;cursor:pointer">−</button><b>' + it.qty + '</b><button onclick="__cartQty(' + i + ',1)" style="width:28px;height:28px;border:1px solid ' + C.line + ';background:#fff;border-radius:8px;cursor:pointer">+</button></div>' +
          '<button onclick="__cartRemove(' + i + ')" style="background:none;border:none;color:' + C.warn + ';cursor:pointer;font-size:18px" title="' + t('remove') + '">×</button></div>';
      }).join('') + '</div>' +
      '<div style="padding:18px 22px;border-top:1px solid ' + C.line + ';position:sticky;bottom:0;background:#fff">' +
        '<div style="display:flex;justify-content:space-between;font-size:18px;margin-bottom:14px"><span>' + t('subtotal') + '</span><b style="font-family:Fraunces,serif">' + money(total) + '</b></div>' +
        '<button onclick="__storeCheckout()" style="width:100%;background:' + C.aqua + ';color:' + C.navyD + ';border:none;padding:15px;border-radius:12px;font-weight:700;font-size:16px;cursor:pointer">' + t('proceed') + '</button></div>';
    }
    var p = overlay(head(t('cart')) + body);
    p.style.display = 'flex'; p.style.flexDirection = 'column';
  }
  window.__cartQty = function (i, d) { var c = cart(); c[i].qty = Math.max(1, c[i].qty + d); saveCart(c); openCart(); };
  window.__cartRemove = function (i) { var c = cart(); c.splice(i, 1); saveCart(c); openCart(); };

  // ---------- AUTH (login / register) ----------
  function openAuth(mode) {
    var isReg = mode === 'register';
    var body = '<div style="padding:24px 26px">' +
      '<div style="display:flex;gap:8px;margin-bottom:20px">' +
        '<button onclick="__storeAuth(\'login\')" style="flex:1;padding:11px;border-radius:10px;border:1px solid ' + (isReg ? C.line : C.navy) + ';background:' + (isReg ? '#fff' : C.navy) + ';color:' + (isReg ? C.muted : '#fff') + ';cursor:pointer;font-weight:600">' + t('login') + '</button>' +
        '<button onclick="__storeAuth(\'register\')" style="flex:1;padding:11px;border-radius:10px;border:1px solid ' + (!isReg ? C.line : C.navy) + ';background:' + (!isReg ? '#fff' : C.navy) + ';color:' + (!isReg ? C.muted : '#fff') + ';cursor:pointer;font-weight:600">' + t('register') + '</button>' +
      '</div>' +
      (isReg ? '<div class="f"><label>' + t('name') + '</label><input id="su-name"></div>' : '') +
      '<div class="f"><label>' + t('email') + '</label><input id="su-email" type="email"></div>' +
      '<div class="f"><label>' + t('password') + '</label><input id="su-pass" type="password"></div>' +
      (isReg ? '<div class="f"><label>' + t('phone') + '</label><input id="su-phone"></div>' : '') +
      '<div id="su-err" style="color:' + C.warn + ';min-height:18px;font-size:13px"></div>' +
      '<button onclick="__storeAuthSubmit(' + isReg + ')" style="width:100%;background:' + C.navy + ';color:#fff;border:none;padding:14px;border-radius:12px;font-weight:700;font-size:16px;cursor:pointer;margin-top:6px">' + (isReg ? t('register') : t('login')) + '</button>' +
      '</div>';
    overlay(head(isReg ? t('register') : t('login')) + body, 'store-modal');
  }
  window.__storeAuth = openAuth;
  window.__storeAuthSubmit = async function (isReg) {
    var err = document.getElementById('su-err'); err.textContent = '';
    var email = document.getElementById('su-email').value.trim();
    var pass = document.getElementById('su-pass').value;
    try {
      var r;
      if (isReg) {
        var name = document.getElementById('su-name').value.trim();
        var phone = document.getElementById('su-phone').value.trim();
        if (!name || !email || !pass) { err.textContent = t('required'); return; }
        r = await api('/auth/register', { method: 'POST', body: { name: name, email: email, password: pass, phone: phone, role: 'customer', ref: new URLSearchParams(location.search).get('ref') || undefined }, auth: false });
      } else {
        if (!email || !pass) { err.textContent = t('required'); return; }
        r = await api('/auth/login', { method: 'POST', body: { email: email, password: pass }, auth: false });
      }
      setAuth(r.token, r.user); closeOverlay(); toast(t('account') + ' ✓');
      if (pendingCheckout) { pendingCheckout = false; window.__storeCheckout(); } else { openAccount(); }
    } catch (e) { err.textContent = e.message; }
  };

  // ---------- CHECKOUT (address + payment) ----------
  var pendingCheckout = false;
  window.__storeCheckout = function () {
    if (!cart().length) { openCart(); return; }
    if (!user()) { pendingCheckout = true; openAuth('login'); return; }
    pendingCheckout = false;
    var total = cart().reduce(function (a, b) { return a + b.price * b.qty; }, 0);
    var body = '<div style="padding:20px 26px">' +
      '<h3 style="font-family:Fraunces,serif;margin:6px 0 14px">' + t('summary') + '</h3>' +
      '<div style="background:' + C.mist + ';border-radius:12px;padding:14px 16px;margin-bottom:18px">' +
        cart().map(function (it) { return '<div style="display:flex;justify-content:space-between;padding:3px 0"><span>' + esc(it.name) + ' ×' + it.qty + '</span><b>' + money(it.price * it.qty) + '</b></div>'; }).join('') +
        '<div style="display:flex;justify-content:space-between;padding:3px 0"><span>' + t('subtotal') + '</span><b>' + money(total) + '</b></div>' +
        '<div style="display:flex;justify-content:space-between;padding:3px 0"><span>' + t('delivery') + '</span><b id="ck-delcost">' + money(DELIVERY[0].cost) + '</b></div>' +
        '<div style="display:flex;justify-content:space-between;border-top:1px solid ' + C.line + ';margin-top:8px;padding-top:8px;font-size:18px"><span>' + t('total') + '</span><b id="ck-total" style="font-family:Fraunces,serif">' + money(total + DELIVERY[0].cost) + '</b></div>' +
      '</div>' +
      '<h3 style="font-family:Fraunces,serif;margin:6px 0 12px">' + t('address') + '</h3>' +
      '<div class="f"><label>' + t('address') + '</label><input id="ck-addr" placeholder="Street, building"></div>' +
      '<div class="f"><label>' + t('city') + '</label><input id="ck-city"></div>' +
      '<h3 style="font-family:Fraunces,serif;margin:14px 0 12px">' + t('delivery') + '</h3>' +
      '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">' +
        DELIVERY.map(function (d, i) {
          return '<label style="display:flex;gap:10px;align-items:center;border:1px solid ' + C.line + ';border-radius:10px;padding:12px;cursor:pointer">' +
            '<input type="radio" name="ck-del" value="' + d.id + '"' + (i === 0 ? ' checked' : '') + ' onchange="__delChange()">' +
            '<span style="flex:1"><b>' + esc(d.name[loc()] || d.name.en) + '</b><div style="color:' + C.muted + ';font-size:12px">' + esc(d.eta[loc()] || d.eta.en) + '</div></span>' +
            '<b>' + (d.cost ? money(d.cost) : t('free')) + '</b></label>';
        }).join('') +
      '</div>' +
      '<h3 style="font-family:Fraunces,serif;margin:14px 0 12px">' + t('payment') + '</h3>' +
      '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">' +
        '<label style="display:flex;gap:10px;align-items:center;border:1px solid ' + C.line + ';border-radius:10px;padding:12px;cursor:pointer"><input type="radio" name="ck-pay" value="card" checked onchange="__payToggle()"> ' + t('payCard') + '</label>' +
        '<label style="display:flex;gap:10px;align-items:center;border:1px solid ' + C.line + ';border-radius:10px;padding:12px;cursor:pointer"><input type="radio" name="ck-pay" value="cod" onchange="__payToggle()"> ' + t('payCod') + '</label>' +
      '</div>' +
      '<div id="ck-card" style="background:' + C.mist + ';border-radius:12px;padding:14px 16px;margin-bottom:14px">' +
        '<div class="f"><label>' + t('cardName') + '</label><input id="ck-cname"></div>' +
        '<div class="f"><label>' + t('cardNum') + '</label><input id="ck-cnum" placeholder="4111 1111 1111 1111" maxlength="19"></div>' +
        '<div style="display:flex;gap:12px"><div class="f" style="flex:1"><label>' + t('cardExp') + '</label><input id="ck-cexp" placeholder="12/28" maxlength="5"></div>' +
        '<div class="f" style="flex:1"><label>' + t('cardCvc') + '</label><input id="ck-ccvc" placeholder="123" maxlength="4"></div></div>' +
      '</div>' +
      '<div id="ck-err" style="color:' + C.warn + ';min-height:18px;font-size:13px"></div>' +
      '<button onclick="__placeOrder(' + total + ')" style="width:100%;background:' + C.aqua + ';color:' + C.navyD + ';border:none;padding:15px;border-radius:12px;font-weight:700;font-size:16px;cursor:pointer">' + t('confirm') + '</button>' +
      '</div>';
    overlay(head(t('checkout')) + body, 'store-modal');
  };
  window.__payToggle = function () {
    var v = document.querySelector('input[name="ck-pay"]:checked').value;
    document.getElementById('ck-card').style.display = v === 'card' ? 'block' : 'none';
  };
  function selectedDelivery() {
    var el = document.querySelector('input[name="ck-del"]:checked');
    var id = el ? el.value : DELIVERY[0].id;
    return DELIVERY.filter(function (d) { return d.id === id; })[0] || DELIVERY[0];
  }
  window.__delChange = function () {
    var d = selectedDelivery();
    var subtotal = cart().reduce(function (a, b) { return a + b.price * b.qty; }, 0);
    var dc = document.getElementById('ck-delcost'); if (dc) dc.textContent = d.cost ? money(d.cost) : t('free');
    var tt = document.getElementById('ck-total'); if (tt) tt.textContent = money(subtotal + d.cost);
  };
  window.__placeOrder = async function (subtotal) {
    var err = document.getElementById('ck-err'); err.textContent = '';
    var addr = document.getElementById('ck-addr').value.trim();
    var city = document.getElementById('ck-city').value.trim();
    var pay = document.querySelector('input[name="ck-pay"]:checked').value;
    var del = selectedDelivery();
    if (!addr || !city) { err.textContent = t('required'); return; }
    if (pay === 'card') {
      var cn = document.getElementById('ck-cnum').value.replace(/\s/g, '');
      if (!document.getElementById('ck-cname').value.trim() || cn.length < 12 || !document.getElementById('ck-cexp').value || !document.getElementById('ck-ccvc').value) { err.textContent = t('required'); return; }
    }
    try {
      err.textContent = '…';
      var items = cart().map(function (c) { return { productId: c.id, qty: c.qty }; });
      var total = subtotal + del.cost;
      var order = await api('/orders', { method: 'POST', body: { items: items, type: 'retail', address: addr + ', ' + city, delivery: (del.name[loc()] || del.name.en), deliveryCost: del.cost, payment: { method: pay } } });
      if (pay === 'card') {
        var po = await api('/payments/order', { method: 'POST', body: { amount: total } });
        await api('/payments/verify', { method: 'POST', body: { razorpayOrderId: po.razorpayOrderId, razorpayPaymentId: 'pay_' + Date.now(), razorpaySignature: 'sig', orderId: order.id } });
      }
      saveCart([]);
      openConfirm(order);
    } catch (e) { err.textContent = e.message; }
  };

  // ---------- ORDER CONFIRMATION ----------
  function openConfirm(order) {
    var body = '<div style="padding:40px 30px;text-align:center">' +
      '<div style="width:82px;height:82px;border-radius:50%;background:' + C.ok + ';color:#fff;font-size:44px;display:flex;align-items:center;justify-content:center;margin:0 auto 18px">✓</div>' +
      '<h2 style="font-family:Fraunces,serif;font-size:26px;margin:0 0 8px">' + t('orderPlaced') + '</h2>' +
      '<p style="color:' + C.muted + ';margin:0 0 6px">' + t('thanks') + '</p>' +
      '<p style="margin:0 0 22px"><b>' + t('orderNo') + ' #' + esc(order.id.slice(0, 8)) + '</b> · ' + money(order.total) + '</p>' +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
        '<button onclick="__openOrders()" style="background:' + C.navy + ';color:#fff;border:none;padding:13px 22px;border-radius:12px;font-weight:600;cursor:pointer">' + t('viewOrders') + '</button>' +
        '<button onclick="__storeClose()" style="background:#fff;color:' + C.navy + ';border:1px solid ' + C.navy + ';padding:13px 22px;border-radius:12px;font-weight:600;cursor:pointer">' + t('continue') + '</button>' +
      '</div></div>';
    overlay(head('✓'), 'store-modal');
    document.querySelector('.store-modal').innerHTML = body;
  }

  // ---------- REFERRAL (App Polish bonus) ----------
  function referral(u) {
    var code = u.referralCode || ('CF-' + String(u.id || '').replace(/-/g, '').slice(0, 8).toUpperCase());
    var link = location.origin + '/?ref=' + code;
    return '<div style="padding:16px 24px;border-bottom:1px solid ' + C.line + '">' +
      '<h3 style="font-family:Fraunces,serif;margin:0 0 6px">' + t('referTitle') + '</h3>' +
      '<p style="color:' + C.muted + ';font-size:13px;margin:0 0 12px">' + t('referDesc') + '</p>' +
      '<div style="display:flex;gap:8px;align-items:center;background:' + C.mist + ';border-radius:10px;padding:10px 12px">' +
        '<input id="ref-link" readonly value="' + esc(link) + '" style="flex:1;border:none;background:none;font-size:13px;color:' + C.navy + '">' +
        '<button onclick="__copyRef()" style="background:' + C.navy + ';color:#fff;border:none;padding:8px 14px;border-radius:8px;cursor:pointer;font-weight:600;white-space:nowrap">' + t('copy') + '</button>' +
      '</div>' +
      '<div style="margin-top:12px;display:flex;gap:16px;align-items:center;flex-wrap:wrap;font-size:14px">' +
        '<div>👥 <b style="font-family:Fraunces,serif;font-size:18px">' + (u.referredCount || 0) + '</b> ' + t('invited') + '</div>' +
        '<div style="color:' + C.ok + ';font-weight:600">' + t('referReward') + '</div>' +
      '</div></div>';
  }
  window.__copyRef = function () {
    var el = document.getElementById('ref-link');
    if (el) { el.select(); try { document.execCommand('copy'); } catch (e) {} if (navigator.clipboard) navigator.clipboard.writeText(el.value); toast('✓ ' + t('copied')); }
  };

  // ---------- ACCOUNT / LK (order history + profile) ----------
  function openAccount() {
    if (!user()) { openAuth('login'); return; }
    var u = user();
    var body = '<div style="padding:8px 0 30px">' +
      '<div style="padding:16px 24px;display:flex;gap:14px;align-items:center;border-bottom:1px solid ' + C.line + '">' +
        '<div style="width:52px;height:52px;border-radius:50%;background:' + C.navy + ';color:#fff;display:flex;align-items:center;justify-content:center;font-family:Fraunces,serif;font-size:22px">' + esc((u.name || '?').charAt(0).toUpperCase()) + '</div>' +
        '<div><div style="font-weight:700;font-size:17px">' + esc(u.name) + '</div><div style="color:' + C.muted + ';font-size:13px">' + esc(u.email) + '</div></div>' +
        '<button onclick="__storeLogout()" style="margin-left:auto;background:none;border:1px solid ' + C.line + ';padding:8px 14px;border-radius:10px;cursor:pointer;color:' + C.muted + '">' + t('logout') + '</button>' +
      '</div>' +
      referral(u) +
      '<div id="lk-orders" style="padding:18px 24px"><h3 style="font-family:Fraunces,serif;margin:0 0 12px">' + t('orderHistory') + '</h3><div style="color:' + C.muted + '">…</div></div>' +
      '<div style="padding:0 24px"><h3 style="font-family:Fraunces,serif;margin:8px 0 12px">' + t('myProfile') + '</h3>' +
        '<div class="f"><label>' + t('phone') + '</label><input id="lk-phone" value="' + esc(u.phone || '') + '"></div>' +
        '<div class="f"><label>' + t('address') + '</label><input id="lk-addr" value="' + esc((u.addresses && u.addresses[0]) || '') + '"></div>' +
        '<button onclick="__saveProfile()" style="background:' + C.navy + ';color:#fff;border:none;padding:12px 22px;border-radius:12px;font-weight:600;cursor:pointer">' + t('save') + '</button>' +
      '</div></div>';
    overlay(head(t('account')) + body);
    loadOrders();
  }
  window.__openAccount = openAccount;
  window.__openOrders = function () { openAccount(); };
  window.__storeLogout = function () { clearAuth(); closeOverlay(); toast(t('logout')); };
  window.__saveProfile = function () {
    var u = user(); if (!u) return;
    u.phone = document.getElementById('lk-phone').value; u.addresses = [document.getElementById('lk-addr').value];
    localStorage.setItem('user', JSON.stringify(u)); toast('✓'); updateBadges();
  };
  async function loadOrders() {
    var el = document.getElementById('lk-orders'); if (!el) return;
    try {
      var orders = await api('/orders');
      el.innerHTML = '<h3 style="font-family:Fraunces,serif;margin:0 0 12px">' + t('orderHistory') + '</h3>' +
        (orders.length ? orders.map(function (o) {
          return '<div style="border:1px solid ' + C.line + ';border-radius:12px;padding:14px 16px;margin-bottom:10px">' +
            '<div style="display:flex;justify-content:space-between"><b>#' + esc(o.id.slice(0, 8)) + '</b><b style="font-family:Fraunces,serif">' + money(o.total) + '</b></div>' +
            '<div style="color:' + C.muted + ';font-size:13px;margin:4px 0">' + new Date(o.createdAt).toLocaleDateString() + ' · ' + o.items.length + ' ' + t('items') + '</div>' +
            '<div style="color:' + C.muted + ';font-size:13px">' + o.items.map(function (i) { return esc(i.name) + '×' + i.qty; }).join(', ') + '</div>' +
            '<div style="margin-top:8px"><span style="background:' + C.mist + ';padding:3px 12px;border-radius:999px;font-size:12px;font-weight:600">' + esc(o.status) + '</span></div></div>';
        }).join('') : '<div style="color:' + C.muted + ';padding:20px 0">' + t('noOrders') + '</div>');
    } catch (e) { el.innerHTML = '<div style="color:' + C.warn + '">' + esc(e.message) + '</div>'; }
  }

  // ---------- tiny form styles ----------
  var st = document.createElement('style');
  st.textContent = '.store-drawer .f,.store-modal .f{margin-bottom:14px}.store-drawer .f label,.store-modal .f label{display:block;font-size:13px;color:' + C.muted + ';margin-bottom:6px}.store-drawer .f input,.store-modal .f input{width:100%;padding:12px;border:1px solid ' + C.line + ';border-radius:10px;font-size:15px;font-family:Outfit,sans-serif}';
  document.head.appendChild(st);

  // ---------- wire header buttons ----------
  window.__storeCart = openCart;
  window.__storeAccount = openAccount;
  document.addEventListener('DOMContentLoaded', function () {
    updateBadges();
    var cc = document.getElementById('cart-btn'); if (cc) cc.addEventListener('click', function (e) { e.preventDefault(); openCart(); });
    var ac = document.getElementById('acc-btn'); if (ac) ac.addEventListener('click', function (e) { e.preventDefault(); openAccount(); });
    var lgs = document.getElementById('lang-switch'); if (lgs) lgs.addEventListener('change', function () { localStorage.setItem('locale', lgs.value); document.documentElement.lang = lgs.value; location.reload(); });
  });
  updateBadges();
})();
