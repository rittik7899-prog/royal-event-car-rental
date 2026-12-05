/**
 * utils/sanitize.js
 * Input sanitization helpers to prevent XSS and injection attacks.
 */

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '/': '&#x2F;',
  '`': '&#x60;',
  '=': '&#x3D;'
};

/**
 * Strips HTML tags and escapes special characters in a string.
 * @param {unknown} value
 * @param {number} maxLength
 * @returns {string}
 */
function sanitizeText(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  const stripped = value
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[\u0000-\u001F\u007F]/g, ' ') // Remove control chars
    .trim()
    .slice(0, maxLength);

  return stripped.replace(/[&<>"'`=/]/g, (char) => HTML_ESCAPE_MAP[char]);
}

/**
 * Normalizes a 10-digit Indian mobile number (removes spaces, +91, leading 0).
 * @param {unknown} value
 * @returns {string}
 */
function normalizeIndianPhone(value) {
  if (typeof value !== 'string') return '';
  let digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

/**
 * Escapes a single value for safe CSV export (prevents formula injection too).
 * @param {unknown} value
 * @returns {string}
 */
function escapeCsvCell(value) {
  let str = value == null ? '' : String(value);
  // Neutralize CSV formula injection (=, +, -, @)
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

module.exports = {
  sanitizeText,
  normalizeIndianPhone,
  escapeCsvCell
};
