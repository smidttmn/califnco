require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

db.init();

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', ts: Date.now(), db: db.usingFirestore() ? 'firestore' : 'memory' })
);

// Raw Firestore document dump (admin) — used by the /firestore.html viewer to show
// that app/admin data really lives in Firebase Firestore (project califnco-6e126).
const { auth, requireRole } = require('./middleware/auth');
app.get('/api/admin/firestore-dump', auth, requireRole('admin'), async (req, res) => {
  try {
    const { getFirestore } = require('firebase-admin/firestore');
    const fsdb = getFirestore();
    const out = {};
    for (const col of ['orders', 'users', 'products']) {
      const snap = await fsdb.collection(col).limit(20).get();
      out[col] = snap.docs.map((d) => ({ _id: d.id, ...d.data() }));
    }
    res.json({ project: 'califnco-6e126', usingFirestore: db.usingFirestore(), collections: out });
  } catch (e) { res.status(500).json({ error: e.message }); }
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
  setHeaders: (res) => res.setHeader('Content-Type', 'application/vnd.android.package-archive')
}));
app.use('/admin', express.static(path.join(root, 'admin', 'dist')));
// Mobile SPA (same app as the Android WebView) served as a web app / PWA
app.use('/app', express.static(path.join(root, 'android', 'assets', 'www')));
app.use(express.static(path.join(root, 'landing')));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Califnco API on :${PORT}`));

module.exports = app;
