const express = require('express');
const crypto = require('crypto');
const { getDb } = require('../db');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();
const uuid = () => crypto.randomUUID();

const toApp = (d) => ({ id: d.id, userId: d.user_id, company: d.company,
  notes: d.notes, status: d.status, createdAt: d.created_at });

router.post('/apply', auth, (req, res) => {
  const { company = '', notes = '' } = req.body || {};
  const id = uuid();
  getDb().prepare('INSERT INTO dealer_applications (id,user_id,company,notes,created_at) VALUES (?,?,?,?,?)')
    .run(id, req.user.sub, company, notes, new Date().toISOString());
  res.status(201).json(toApp(getDb().prepare('SELECT * FROM dealer_applications WHERE id=?').get(id)));
});

router.get('/', auth, requireRole('admin'), (req, res) => {
  res.json(getDb().prepare('SELECT * FROM dealer_applications ORDER BY created_at DESC').all().map(toApp));
});

router.patch('/:id', auth, requireRole('admin'), (req, res) => {
  const status = req.body?.status;
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'bad status' });
  const db = getDb();
  db.prepare('UPDATE dealer_applications SET status=? WHERE id=?').run(status, req.params.id);
  const app = db.prepare('SELECT * FROM dealer_applications WHERE id=?').get(req.params.id);
  if (status === 'approved' && app) db.prepare("UPDATE users SET role='dealer' WHERE id=?").run(app.user_id);
  res.json(toApp(app));
});

module.exports = router;
