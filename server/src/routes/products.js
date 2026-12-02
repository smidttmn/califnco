const express = require('express');
const db = require('../db');
const router = express.Router();

function toProduct(p, locale = 'en') {
  const loc = ['en', 'ru', 'es'].includes(locale) ? locale : 'en';
  return {
    id: p.id, category: p.category, price: p.price, wholesalePrice: p.wholesalePrice ?? p.wholesale_price,
    image: p.image, stock: p.stock,
    name: p['name_' + loc] || p.name_en || p.name,
    description: p['desc_' + loc] || p.desc_en || p.description,
  };
}

router.get('/', async (req, res) => {
  try {
    const { locale = 'en', category, q } = req.query;
    let rows = await db.listProducts();
    if (category) rows = rows.filter((r) => r.category === category);
    if (q) rows = rows.filter((r) => (r.name_en || r.name || '').toLowerCase().includes(String(q).toLowerCase()));
    res.json(rows.map((r) => toProduct(r, locale)));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const p = await db.getProduct(req.params.id);
    if (!p) return res.status(404).json({ error: 'not found' });
    res.json(toProduct(p, req.query.locale || 'en'));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
