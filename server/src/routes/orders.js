const express = require('express');
const db = require('../db');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

// Create order (customer/dealer). Items: [{productId, qty}]
router.post('/', auth, async (req, res) => {
  try {
    const { items, type = 'retail', address = '', payment } = req.body || {};
    if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'items required' });
    const full = [];
    let total = 0;
    for (const it of items) {
      const p = await db.getProduct(it.productId);
      if (!p) return res.status(400).json({ error: 'unknown product ' + it.productId });
      const qty = Math.max(1, Number(it.qty) || 1);
      const unit = (type === 'bulk' && req.user.role === 'dealer') ? (p.wholesalePrice ?? p.wholesale_price) : p.price;
      full.push({ productId: p.id, name: p.name_en || p.name, qty, price: unit });
      total += unit * qty;
    }
    const order = await db.createOrder({ userId: req.user.sub, items: full, total, type, address, payment: payment || null });
    res.status(201).json(order);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/', auth, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const orders = await db.listOrders((isAdmin && req.query.all) ? null : req.user.sub);
    res.json(orders);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const o = await db.getOrder(req.params.id);
    if (!o) return res.status(404).json({ error: 'not found' });
    if (o.userId !== req.user.sub && req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
    res.json(o);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id/status', auth, requireRole('admin'), async (req, res) => {
  try {
    const { status } = req.body || {};
    const allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'bad status' });
    await db.updateOrderStatus(req.params.id, status);
    res.json(await db.getOrder(req.params.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
