require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
const { auth, requireRole } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

db.init();

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', ts: Date.now(), db: db.usingFirestore() ? 'firestore' : 'memory' })
);

// Admin: list all users (for user management in the admin panel)
app.get('/api/users', auth, requireRole('admin'), async (req, res) => {
  try {
    const { getFirestore } = require('firebase-admin/firestore');
    const fsdb = getFirestore();
    const snap = await fsdb.collection('users').limit(200).get();
    const users = snap.docs.map((d) => {
      const u = d.data();
      return { id: d.id, name: u.name, email: u.email, role: u.role, phone: u.phone, locale: u.locale, createdAt: u.createdAt };
    });
    res.json(users);
  } catch (e) {
    // fallback for memory store
    try {
      const rows = await db.listNotifications(null); // touch db
      res.json([]);
    } catch { res.status(500).json({ error: e.message }); }
  }
});

// Raw Firestore document dump (admin) — used by the /firestore.html viewer to show
app.get('/api/admin/firestore-dump', auth, async (req, res) => {
  try {
    const { getFirestore } = require('firebase-admin/firestore');
    const fsdb = getFirestore();
    const out = {};
    for (const col of ['orders', 'users', 'products']) {
      let query = fsdb.collection(col);
      if (col === 'orders') query = query.orderBy('createdAt', 'desc');
      const snap = await query.limit(20).get();
      out[col] = snap.docs.map((d) => ({ _id: d.id, ...d.data() }));
    }
    res.json({ project: 'califnco-6e126', usingFirestore: db.usingFirestore(), collections: out });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Reverse geocode proxy (OpenStreetMap Nominatim) — the browser calls THIS
// same-origin endpoint instead of nominatim directly (direct calls get aborted
// by UA/CORS policies). Keeps the map address autofill reliable.
app.get('/api/geo/reverse', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) return res.status(400).json({ error: 'lat/lon required' });
    const r = await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat='
      + encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lon),
      { headers: { 'User-Agent': 'califnco-app/1.0 (delivery address picker)' } });
    res.json(await r.json());
  } catch (e) { res.status(502).json({ error: e.message }); }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/service', require('./routes/service'));
app.use('/api/dealers', require('./routes/dealers'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/notifications', require('./routes/notifications'));

// Static: APK downloads + landing + admin
const root = path.join(__dirname, '..', '..');
app.use('/downloads', express.static(path.join(root, 'downloads'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.apk')) res.setHeader('Content-Type', 'application/vnd.android.package-archive');
  }
}));
app.use('/admin', express.static(path.join(root, 'admin', 'dist')));
// Product images served at root /img/products so the landing (/) and store (/app/)
// both resolve the relative `img/products/<id>.jpg` paths correctly.
app.use('/img/products', express.static(path.join(root, 'android', 'assets', 'www', 'img', 'products')));
// Mobile SPA (same app as the Android WebView) served as a web app / PWA
app.use('/app', express.static(path.join(root, 'android', 'assets', 'www')));
app.use(express.static(path.join(root, 'landing')));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Califnco API on :${PORT}`));

module.exports = app;
