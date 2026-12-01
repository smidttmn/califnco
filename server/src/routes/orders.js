const express = require('express');
const crypto = require('crypto');
const { getDb } = require('../db');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();
const uuid = () => crypto.randomUUID();

function toOrder(o) {
  return {
    id: o.id, userId: o.user_id, items: JSON.parse(o.items || '[]'),
    total: o.total, status: o.status, type: o.type,
    address: o.address, payment: o.payment ? JSON.parse(o.payment) : null,
    createdAt: o.created_at,
  };
}

// Create order (customer/dealer). Items: [{productId, qty}]
router.post('/', auth, (req, res) => {
  const { items, type = 'retail', address = '', payment } = req.body || {};
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'items required' });
  const db = getDb();
  const full = [];
  let total = 0;
  for (const it of items) {
    const p = db.prepare('SELECT * FROM products WHERE id=?').get(it.productId);
    if (!p) return res.status(400).json({ error: 'unknown product ' + it.productId });
    const qty = Math.max(1, Number(it.qty) || 1);
    // Dealer bulk / wholesale price when type=bulk and role=dealer
    const unit = (type === 'bulk' && req.user.role === 'dealer') ? p.wholesale_price : p.price;
    full.push({ productId: p.id, name: p.name_en, qty, price: unit });
    total += unit * qty;
  }
  const id = uuid();
  db.prepare('INSERT INTO orders (id,user_id,items,total,status,type,address,payment,created_at) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(id, req.user.sub, JSON.stringify(full), total, 'pending', type, address,
      payment ? JSON.stringify(payment) : null, new Date().toISOString());
  const order = db.prepare('SELECT * FROM orders WHERE id=?').get(id);
  res.status(201).json(toOrder(order));
});

// List orders: own, or all when admin with ?all=1
router.get('/', auth, (req, res) => {
  const db = getDb();
  const isAdmin = req.user.role === 'admin';
  const rows = (isAdmin && req.query.all)
    ? db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all()
    : db.prepare('SELECT * FROM orders WHERE user_id=? ORDER BY created_at DESC').all(req.user.sub);
  res.json(rows.map(toOrder));
});

router.get('/:id', auth, (req, res) => {
  const o = getDb().prepare('SELECT * FROM orders WHERE id=?').get(req.params.id);
  if (!o) return res.status(404).json({ error: 'not found' });
  if (o.user_id !== req.user.sub && req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
  res.json(toOrder(o));
});

// Admin updates status (drives live sync demo)
router.patch('/:id/status', auth, requireRole('admin'), (req, res) => {
  const { status } = req.body || {};
  const allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) return res.status(400).json({ error: 'bad status' });
  const db = getDb();
  db.prepare('UPDATE orders SET status=? WHERE id=?').run(status, req.params.id);
  const o = db.prepare('SELECT * FROM orders WHERE id=?').get(req.params.id);
  res.json(toOrder(o));
});

module.exports = router;
