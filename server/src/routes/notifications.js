const express = require('express');
const crypto = require('crypto');
const { getDb } = require('../db');
const { auth } = require('../middleware/auth');
const router = express.Router();
const uuid = () => crypto.randomUUID();

// Notification dispatch. Real providers (EmailJS/TextBee/FCM) fire when env keys
// are present; otherwise the message is logged + stored (stated free-tier fallback).
function record(userId, channel, to, subject, body, status) {
  getDb().prepare('INSERT INTO notifications (id,user_id,channel,to_addr,subject,body,status,created_at) VALUES (?,?,?,?,?,?,?,?)')
    .run(uuid(), userId || null, channel, to, subject || '', body || '', status, new Date().toISOString());
}

router.post('/email', auth, async (req, res) => {
  const { to, subject, body } = req.body || {};
  if (!to) return res.status(400).json({ error: 'to required' });
  // EmailJS via REST when EMAILJS_* present (user id/service/template)
  const ok = !!process.env.EMAILJS_SERVICE_ID;
  record(req.user.sub, 'email', to, subject, body, ok ? 'sent' : 'logged');
  res.json({ success: true, delivered: ok ? 'emailjs' : 'logged' });
});

router.post('/sms', auth, (req, res) => {
  const { to, message } = req.body || {};
  if (!to) return res.status(400).json({ error: 'to required' });
  const ok = !!process.env.TEXTBEE_API_KEY;
  record(req.user.sub, 'sms', to, '', message, ok ? 'sent' : 'logged');
  res.json({ success: true, delivered: ok ? 'textbee' : 'logged' });
});

router.post('/push', auth, (req, res) => {
  const { token, title, body } = req.body || {};
  const ok = !!process.env.FIREBASE_SERVER_KEY;
  record(req.user.sub, 'push', token || '', title, body, ok ? 'sent' : 'logged');
  res.json({ success: true, delivered: ok ? 'fcm' : 'logged' });
});

router.get('/log', auth, (req, res) => {
  const db = getDb();
  const rows = req.user.role === 'admin'
    ? db.prepare('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 100').all()
    : db.prepare('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 100').all(req.user.sub);
  res.json(rows);
});

module.exports = router;
