const express = require('express');
const crypto = require('crypto');
const { getDb } = require('../db');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();
const uuid = () => crypto.randomUUID();

const toBooking = (b) => ({ id: b.id, userId: b.user_id, productId: b.product_id,
  date: b.date, address: b.address, notes: b.notes, status: b.status, createdAt: b.created_at });

router.post('/', auth, (req, res) => {
  const { productId = '', date, address = '', notes = '' } = req.body || {};
  if (!date || !address) return res.status(400).json({ error: 'date,address required' });
  const id = uuid();
  getDb().prepare('INSERT INTO service_bookings (id,user_id,product_id,date,address,notes,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(id, req.user.sub, productId, date, address, notes, new Date().toISOString());
  res.status(201).json(toBooking(getDb().prepare('SELECT * FROM service_bookings WHERE id=?').get(id)));
});

router.get('/', auth, (req, res) => {
  const db = getDb();
  const rows = (req.user.role === 'admin' && req.query.all)
    ? db.prepare('SELECT * FROM service_bookings ORDER BY created_at DESC').all()
    : db.prepare('SELECT * FROM service_bookings WHERE user_id=? ORDER BY created_at DESC').all(req.user.sub);
  res.json(rows.map(toBooking));
});

router.patch('/:id/status', auth, requireRole('admin'), (req, res) => {
  const status = req.body?.status || 'pending';
  getDb().prepare('UPDATE service_bookings SET status=? WHERE id=?').run(status, req.params.id);
  res.json(toBooking(getDb().prepare('SELECT * FROM service_bookings WHERE id=?').get(req.params.id)));
});

module.exports = router;
