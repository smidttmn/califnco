// Data layer — Firebase Firestore (primary). Async CRUD for the Califnco domain.
// Collections: users, products, orders, service_bookings, dealer_applications, notifications.
// Falls back to in-memory (non-persistent) only if Firebase fails to init, so the
// API never hard-crashes; check `usingFirestore` for which is active.
const path = require('path');
const crypto = require('crypto');

let db = null;
let usingFirestore = false;

function init() {
  if (db) return db;
  try {
    const { initializeApp, cert } = require('firebase-admin/app');
    const { getFirestore } = require('firebase-admin/firestore');
    const sa = require(path.join(__dirname, '..', 'firebase-service-account.json'));
    initializeApp({ credential: cert(sa) });
    db = getFirestore();
    usingFirestore = true;
  } catch (e) {
    console.error('[db] Firestore init failed, using memory fallback:', e.message);
    db = memoryStore();
    usingFirestore = false;
  }
  return db;
}

const uuid = () => crypto.randomUUID();

// ---------- tiny in-memory fallback (mirrors the Firestore function surface) ----------
function memoryStore() {
  const data = { users: [], products: [], orders: [], service_bookings: [], dealer_applications: [], notifications: [] };
  return {
    _mem: data,
    collection: (name) => ({
      doc: (id) => ({
        set: async (o) => { const i = data[name].findIndex((x) => x.id === id); const rec = { ...o, id }; if (i >= 0) data[name][i] = rec; else data[name].push(rec); },
        get: async () => ({ exists: data[name].some((x) => x.id === id), data: () => data[name].find((x) => x.id === id) }),
        update: async (o) => { const i = data[name].findIndex((x) => x.id === id); if (i >= 0) data[name][i] = { ...data[name][i], ...o }; },
        delete: async () => { data[name] = data[name].filter((x) => x.id !== id); },
      }),
      add: async (o) => { const id = uuid(); data[name].push({ ...o, id }); return { id }; },
      get: async () => ({ docs: data[name].map((d) => ({ id: d.id, data: () => d })) }),
      where: (f, op, v) => ({ get: async () => ({ docs: data[name].filter((d) => f.split('.').reduce((a, k) => a?.[k], d) === v).map((d) => ({ id: d.id, data: () => d })) }), orderBy: () => ({ get: async () => ({ docs: data[name].map((d) => ({ id: d.id, data: () => d })) }) }) }),
    }),
  };
}

// ---------- users ----------
async function createUser({ name, email, passwordHash, role = 'customer', phone = '', locale = 'en', referredBy = null }) {
  const id = uuid();
  const referralCode = 'CF-' + id.replace(/-/g, '').slice(0, 8).toUpperCase();
  const rec = { id, name, email, passwordHash, role, phone, addresses: [], locale, referralCode, referredBy, referredCount: 0, createdAt: new Date().toISOString() };
  await init().collection('users').doc(id).set(rec);
  return rec;
}
async function findUserByEmail(email) {
  const snap = await init().collection('users').where('email', '==', email).get();
  return snap.docs[0] ? { id: snap.docs[0].id, ...snap.docs[0].data() } : null;
}
async function findUserByReferralCode(code) {
  const snap = await init().collection('users').where('referralCode', '==', code).get();
  return snap.docs[0] ? { id: snap.docs[0].id, ...snap.docs[0].data() } : null;
}
async function incrementReferredCount(userId) {
  const u = await findUserById(userId);
  if (u) await init().collection('users').doc(userId).update({ referredCount: (u.referredCount || 0) + 1 });
}
async function findUserById(id) {
  const d = await init().collection('users').doc(id).get();
  return d.exists ? { id: d.id, ...d.data() } : null;
}
async function updateUser(id, patch) { await init().collection('users').doc(id).update(patch); }

// ---------- products ----------
async function listProducts() {
  const snap = await init().collection('products').get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
async function getProduct(id) {
  const d = await init().collection('products').doc(id).get();
  return d.exists ? { id: d.id, ...d.data() } : null;
}
async function upsertProduct(id, rec) { await init().collection('products').doc(id).set(rec, { merge: true }); }

// ---------- orders ----------
async function createOrder(rec) {
  const id = uuid();
  const order = { id, ...rec, status: rec.status || 'pending', createdAt: new Date().toISOString() };
  await init().collection('orders').doc(id).set(order);
  return order;
}
async function listOrders(userId) {
  let ref = init().collection('orders');
  const snap = userId ? await ref.where('userId', '==', userId).get() : await ref.get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}
async function getOrder(id) {
  const d = await init().collection('orders').doc(id).get();
  return d.exists ? { id: d.id, ...d.data() } : null;
}
async function updateOrderStatus(id, status) { await init().collection('orders').doc(id).update({ status }); }

// ---------- service bookings ----------
async function createServiceBooking(rec) {
  const id = uuid();
  const b = { id, ...rec, status: rec.status || 'pending', createdAt: new Date().toISOString() };
  await init().collection('service_bookings').doc(id).set(b);
  return b;
}
async function listServiceBookings(userId) {
  let ref = init().collection('service_bookings');
  const snap = userId ? await ref.where('userId', '==', userId).get() : await ref.get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}
async function updateServiceStatus(id, status) { await init().collection('service_bookings').doc(id).update({ status }); }

// ---------- dealer applications ----------
async function createDealerApplication(rec) {
  const id = uuid();
  const a = { id, ...rec, status: 'pending', createdAt: new Date().toISOString() };
  await init().collection('dealer_applications').doc(id).set(a);
  return a;
}
async function listDealerApplications() {
  const snap = await init().collection('dealer_applications').get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}
async function updateDealerApplication(id, status) { await init().collection('dealer_applications').doc(id).update({ status }); }

// ---------- notifications ----------
async function createNotification(rec) {
  const id = uuid();
  const n = { id, ...rec, createdAt: new Date().toISOString() };
  await init().collection('notifications').doc(id).set(n);
  return n;
}
async function listNotifications(userId) {
  let ref = init().collection('notifications');
  const snap = userId ? await ref.where('userId', '==', userId).get() : await ref.get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 100);
}

module.exports = {
  init, usingFirestore: () => usingFirestore, uuid,
  createUser, findUserByEmail, findUserById, updateUser, findUserByReferralCode, incrementReferredCount,
  listProducts, getProduct, upsertProduct,
  createOrder, listOrders, getOrder, updateOrderStatus,
  createServiceBooking, listServiceBookings, updateServiceStatus,
  createDealerApplication, listDealerApplications, updateDealerApplication,
  createNotification, listNotifications,
};
