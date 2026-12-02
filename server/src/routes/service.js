const express = require('express');
const db = require('../db');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { productId = '', date, address = '', notes = '' } = req.body || {};
    if (!date || !address) return res.status(400).json({ error: 'date,address required' });
    const b = await db.createServiceBooking({ userId: req.user.sub, productId, date, address, notes });
    res.status(201).json(b);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/', auth, async (req, res) => {
  try {
    const rows = await db.listServiceBookings((req.user.role === 'admin' && req.query.all) ? null : req.user.sub);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id/status', auth, requireRole('admin'), async (req, res) => {
  try {
    const status = req.body?.status || 'pending';
    await db.updateServiceStatus(req.params.id, status);
    res.json({ id: req.params.id, status });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
