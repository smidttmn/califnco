// JWT-style auth using built-in crypto (HS256-like), no external deps.
// Token format: base64(header).base64(payload).base64(hmac)
const crypto = require('crypto');
const JWT_SECRET = process.env.JWT_SECRET || 'califnco-dev-secret-change-me';

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const hmac = (data) => crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');

function sign(user, expiresInSec = 7 * 86400) {
  const payload = { sub: user.id, role: user.role, exp: Math.floor(Date.now() / 1000) + expiresInSec };
  const head = b64({ alg: 'HS256', typ: 'JWT' });
  const body = b64(payload);
  return `${head}.${body}.${hmac(head + '.' + body)}`;
}

function verify(token) {
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const [head, body, sig] = parts;
  if (hmac(head + '.' + body) !== sig) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

function auth(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  const payload = token && verify(token);
  if (!payload) return res.status(401).json({ error: 'invalid token' });
  req.user = payload;
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: 'forbidden' });
    next();
  };
}

module.exports = { sign, auth, requireRole, JWT_SECRET };
