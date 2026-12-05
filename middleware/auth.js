/**
 * middleware/auth.js
 * Lightweight HMAC-SHA256 token authentication for the Admin Panel.
 */

const crypto = require('crypto');

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function getSecret() {
  return process.env.TOKEN_SECRET || 'fallback-dev-secret-change-in-production';
}

/**
 * Constant-time password comparison against ADMIN_PASSWORD in .env.
 * @param {string} inputPassword
 * @returns {boolean}
 */
function verifyAdminPassword(inputPassword) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof inputPassword !== 'string') return false;

  const a = Buffer.from(inputPassword, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Generates a signed, expiring admin bearer token.
 * @returns {{ token: string, expiresAt: number }}
 */
function issueAdminToken() {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: expiresAt })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

/**
 * Verifies an admin bearer token.
 * @param {string} token
 * @returns {boolean}
 */
function verifyAdminToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;

  const expectedSig = crypto.createHmac('sha256', getSecret()).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

/**
 * Express middleware protecting admin routes.
 */
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!verifyAdminToken(token)) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Please log in to the admin panel.'
    });
  }
  next();
}

module.exports = {
  verifyAdminPassword,
  issueAdminToken,
  requireAdmin
};
