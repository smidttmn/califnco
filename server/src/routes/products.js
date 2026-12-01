const express = require('express');
const { getDb } = require('../db');
const router = express.Router();

function toProduct(p, locale = 'en') {
  const loc = ['en', 'ru', 'es'].includes(locale) ? locale : 'en';
  return {
    id: p.id, category: p.category, price: p.price, wholesalePrice: p.wholesale_price,
    image: p.image, stock: p.stock,
    name: p['name_' + loc] || p.name_en,
    description: p['desc_' + loc] || p.desc_en,
  };
}

router.get('/', (req, res) => {
  const { locale = 'en', category, q } = req.query;
  let rows = getDb().prepare('SELECT * FROM products').all();
  if (category) rows = rows.filter((r) => r.category === category);
  if (q) rows = rows.filter((r) => (r.name_en || '').toLowerCase().includes(String(q).toLowerCase()));
  res.json(rows.map((r) => toProduct(r, locale)));
});

router.get('/:id', (req, res) => {
  const p = getDb().prepare('SELECT * FROM products WHERE id=?').get(req.params.id);
  if (!p) return res.status(404).json({ error: 'not found' });
  res.json(toProduct(p, req.query.locale || 'en'));
});

module.exports = router;
