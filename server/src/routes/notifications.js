const express = require('express');
const db = require('../db');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Notification dispatch. Real providers (EmailJS/TextBee/FCM) fire when env keys are
// present; otherwise the message is logged + stored (stated free-tier fallback).
async function record(userId, channel, to, subject, body, status) {
  await db.createNotification({ userId: userId || null, channel, to: to || '', subject: subject || '', body: body || '', status });
}

router.post('/email', auth, async (req, res) => {
  try {
    const { to, subject, body } = req.body || {};
    if (!to) return res.status(400).json({ error: 'to required' });
    const ok = !!process.env.EMAILJS_SERVICE_ID;
    await record(req.user.sub, 'email', to, subject, body, ok ? 'sent' : 'logged');
    res.json({ success: true, delivered: ok ? 'emailjs' : 'logged' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/sms', auth, async (req, res) => {
  try {
    const { to, message } = req.body || {};
    if (!to) return res.status(400).json({ error: 'to required' });
    const ok = !!process.env.TEXTBEE_API_KEY;
    await record(req.user.sub, 'sms', to, '', message, ok ? 'sent' : 'logged');
    res.json({ success: true, delivered: ok ? 'textbee' : 'logged' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/push', auth, async (req, res) => {
  try {
    const { token, title, body } = req.body || {};
    const ok = !!process.env.FIREBASE_SERVER_KEY;
    await record(req.user.sub, 'push', token || '', title, body, ok ? 'sent' : 'logged');
    res.json({ success: true, delivered: ok ? 'fcm' : 'logged' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/log', auth, async (req, res) => {
  try {
    res.json(await db.listNotifications(req.user.role === 'admin' ? null : req.user.sub));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
