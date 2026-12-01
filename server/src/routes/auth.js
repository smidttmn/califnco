const express = require('express');
const crypto = require('crypto');
const { getDb } = require('../db');
const { sign, auth } = require('../middleware/auth');
const router = express.Router();

const uuid = () => crypto.randomUUID();
const hashPw = (pw) => {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(String(pw), salt, 64).toString('hex');
};
const checkPw = (pw, stored) => {
  const [salt, hash] = String(stored).split(':');
  const test = crypto.scryptSync(String(pw), salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(test, 'hex'));
};

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone,
    addresses: JSON.parse(u.addresses || '[]'), locale: u.locale };
}

router.post('/register', (req, res) => {
  const { name, email, password, role = 'customer', phone } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'name,email,password required' });
  const db = getDb();
  if (db.prepare('SELECT id FROM users WHERE email=?').get(email)) return res.status(409).json({ error: 'email exists' });
  const id = uuid();
  db.prepare('INSERT INTO users (id,name,email,password_hash,role,phone,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(id, name, email, hashPw(password), role, phone || null, new Date().toISOString());
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(id);
  res.json({ token: sign(user), user: publicUser(user) });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = getDb().prepare('SELECT * FROM users WHERE email=?').get(email || '');
  if (!user || !checkPw(password || '', user.password_hash)) return res.status(401).json({ error: 'invalid credentials' });
  res.json({ token: sign(user), user: publicUser(user) });
});

router.get('/me', auth, (req, res) => {
  const user = getDb().prepare('SELECT * FROM users WHERE id=?').get(req.user.sub);
  if (!user) return res.status(404).json({ error: 'not found' });
  res.json({ user: publicUser(user) });
});

module.exports = router;
