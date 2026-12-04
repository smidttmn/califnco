// Califnco API client. Works from WebView (live server) or localhost dev.
const API_BASE = (function () {
  const q = new URLSearchParams(location.search).get('api');
  if (q) return q.replace(/\/$/, '');
  const saved = localStorage.getItem('api_base');
  if (saved) return saved.replace(/\/$/, '');
  // Served over http/https (web or reverse proxy): API is same-origin /api.
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    return location.origin + '/api';
  }
  // file:// (Android WebView bundle): hit the live production API over http.
  return 'http://califnco.faceartstore.com/api';
})();

function token() { return localStorage.getItem('token') || ''; }
function setAuth(t, u) { if (t) localStorage.setItem('token', t); if (u) localStorage.setItem('user', JSON.stringify(u)); }
function clearAuth() { localStorage.removeItem('token'); localStorage.removeItem('user'); }
function currentUser() { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; } }

async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && token()) headers.Authorization = 'Bearer ' + token();
  const res = await fetch(API_BASE + path, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && auth) { clearAuth(); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
  return data;
}

const API = {
  base: API_BASE,
  register: (d) => api('/auth/register', { method: 'POST', body: d, auth: false }),
  login: (d) => api('/auth/login', { method: 'POST', body: d, auth: false }),
  me: () => api('/auth/me'),
  products: (locale) => api('/products?locale=' + (locale || I18N.locale), { auth: false }),
  product: (id) => api('/products/' + id + '?locale=' + I18N.locale, { auth: false }),
  createOrder: (d) => api('/orders', { method: 'POST', body: d }),
  orders: (all) => api('/orders' + (all ? '?all=1' : '')),
  order: (id) => api('/orders/' + id),
  setOrderStatus: (id, status) => api('/orders/' + id + '/status', { method: 'PATCH', body: { status } }),
  bookService: (d) => api('/service', { method: 'POST', body: d }),
  services: (all) => api('/service' + (all ? '?all=1' : '')),
  setServiceStatus: (id, status) => api('/service/' + id + '/status', { method: 'PATCH', body: { status } }),
  applyDealer: (d) => api('/dealers/apply', { method: 'POST', body: d }),
  dealers: () => api('/dealers'),
  setDealer: (id, status) => api('/dealers/' + id, { method: 'PATCH', body: { status } }),
  payOrder: (amount) => api('/payments/order', { method: 'POST', body: { amount } }),
  verifyPayment: (d) => api('/payments/verify', { method: 'POST', body: d }),
  notifyEmail: (d) => api('/notifications/email', { method: 'POST', body: d }),
  notifySms: (d) => api('/notifications/sms', { method: 'POST', body: d }),
  notifyPush: (d) => api('/notifications/push', { method: 'POST', body: d }),
  notificationLog: (all) => api('/notifications/log' + (all ? '?all=1' : '')),
};
