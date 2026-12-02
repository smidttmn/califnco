const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const { sign, auth } = require('../middleware/auth');
const router = express.Router();

const hashPw = (pw) => {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(String(pw), salt, 64).toString('hex');
};
const checkPw = (pw, stored) => {
  const [salt, hash] = String(stored).split(':');
  const test = crypto.scryptSync(String(pw), salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(test, 'hex'));
};
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone, addresses: u.addresses || [], locale: u.locale, referralCode: u.referralCode, referredCount: u.referredCount || 0 });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'customer', phone, ref } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ error: 'name,email,password required' });
    if (await db.findUserByEmail(email)) return res.status(409).json({ error: 'email exists' });
    // referral: if a valid ref code is given, link the new user to that referrer
    let referredBy = null;
    if (ref) {
      const referrer = await db.findUserByReferralCode(String(ref).trim());
      if (referrer) referredBy = referrer.id;
    }
    const user = await db.createUser({ name, email, passwordHash: hashPw(password), role, phone: phone || '', referredBy });
    if (referredBy) await db.incrementReferredCount(referredBy);
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = await db.findUserByEmail(email || '');
    if (!user || !checkPw(password || '', user.passwordHash)) return res.status(401).json({ error: 'invalid credentials' });
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/me', auth, async (req, res) => {
  try {
    const user = await db.findUserById(req.user.sub);
    if (!user) return res.status(404).json({ error: 'not found' });
    res.json({ user: publicUser(user) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
