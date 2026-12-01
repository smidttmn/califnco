require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { init } = require('./db');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

init();

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', ts: Date.now(), db: process.env.FIREBASE_PROJECT_ID ? 'firebase' : 'sqlite' })
);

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
