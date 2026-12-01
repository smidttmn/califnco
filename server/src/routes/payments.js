const express = require('express');
const crypto = require('crypto');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Razorpay test mode. If RAZORPAY_KEY_ID/SECRET absent, runs in mock mode so the
// checkout flow still works end-to-end without keys (stated alternative).
const KEY_ID = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const MOCK = !KEY_ID;

router.post('/order', auth, (req, res) => {
  const amount = Math.max(1, Number(req.body?.amount) || 1); // INR
  const currency = req.body?.currency || 'INR';
  if (MOCK) {
    return res.json({ mock: true, razorpayOrderId: 'order_mock_' + Date.now(),
      amount: amount * 100, currency, keyId: 'rzp_test_mock' });
  }
  let Razorpay;
  try { Razorpay = require('razorpay'); } catch { Razorpay = null; }
  if (!Razorpay) {
    return res.json({ mock: true, razorpayOrderId: 'order_mock_' + Date.now(),
      amount: amount * 100, currency, keyId: KEY_ID, note: 'razorpay SDK not installed — mock order' });
  }
  const rzp = new Razorpay({ key_id: KEY_ID, key_secret: KEY_SECRET });
  rzp.orders.create({ amount: amount * 100, currency }, (err, order) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ razorpayOrderId: order.id, amount: order.amount, currency, keyId: KEY_ID });
  });
});

router.post('/verify', auth, (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body || {};
  if (MOCK) return res.json({ success: true, mock: true, orderId });
  const expected = crypto.createHmac('sha256', KEY_SECRET)
    .update(razorpayOrderId + '|' + razorpayPaymentId).digest('hex');
  if (expected !== razorpaySignature) return res.status(400).json({ success: false, error: 'bad signature' });
  res.json({ success: true, orderId });
});

module.exports = router;
