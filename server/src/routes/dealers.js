const express = require('express');
const db = require('../db');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

router.post('/apply', auth, async (req, res) => {
  try {
    const { company = '', notes = '' } = req.body || {};
    const a = await db.createDealerApplication({ userId: req.user.sub, company, notes });
    res.status(201).json(a);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/', auth, requireRole('admin'), async (req, res) => {
  try { res.json(await db.listDealerApplications()); } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id', auth, requireRole('admin'), async (req, res) => {
  try {
    const status = req.body?.status;
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'bad status' });
    await db.updateDealerApplication(req.params.id, status);
    if (status === 'approved') {
      const app = (await db.listDealerApplications()).find((x) => x.id === req.params.id);
      if (app) await db.updateUser(app.userId, { role: 'dealer' });
    }
    res.json({ id: req.params.id, status });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
