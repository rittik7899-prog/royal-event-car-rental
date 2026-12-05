/**
 * middleware/validate.js
 * Strict validation & sanitization for incoming enquiry payloads.
 */

const { sanitizeText, normalizeIndianPhone } = require('../utils/sanitize');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

function validateEnquiry(req, res, next) {
  const errors = {};
  const body = req.body || {};

  const name = sanitizeText(body.name, 100);
  const phone = normalizeIndianPhone(body.phone);
  const email = sanitizeText(body.email || '', 120);
  const service = sanitizeText(body.service, 120);
  const eventDate = sanitizeText(body.eventDate, 20);
  const location = sanitizeText(body.location, 150);
  const message = sanitizeText(body.message || '', 1000);

  if (!name || name.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  if (!INDIAN_PHONE_REGEX.test(phone)) {
    errors.phone = 'Please enter a valid 10-digit Indian mobile number.';
  }

  if (email && !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!service) {
    errors.service = 'Please select a service or event type.';
  }

  if (!eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    errors.eventDate = 'Please select a valid event date.';
  } else {
    const todayStr = new Date().toISOString().split('T')[0];
    if (eventDate < todayStr) {
      errors.eventDate = 'Event date cannot be in the past.';
    }
  }

  if (!location || location.length < 2) {
    errors.location = 'Please enter your event location or city.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Please correct the highlighted fields.',
      errors
    });
  }

  req.sanitizedEnquiry = {
    name,
    phone,
    email,
    service,
    eventDate,
    location,
    message
  };

  next();
}

module.exports = {
  validateEnquiry
};
