/**
 * routes/enquiry.js
 * Public endpoint for submitting customer enquiries.
 */

const express = require('express');
const crypto = require('crypto');
const { readJson, writeJson } = require('../utils/storage');
const { validateEnquiry } = require('../middleware/validate');
const { enquiryLimiter } = require('../middleware/rateLimiter');
const { sendEnquiryNotification } = require('../utils/mailer');

const router = express.Router();
const ENQUIRIES_FILE = 'enquiries.json';

/**
 * POST /api/enquiry
 * Validates, sanitizes, persists a new enquiry, and triggers optional email notification.
 */
router.post('/enquiry', enquiryLimiter, validateEnquiry, async (req, res, next) => {
  try {
    const newEnquiry = {
      id: `ENQ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      ...req.sanitizedEnquiry,
      status: 'New',
      createdAt: new Date().toISOString()
    };

    const enquiries = await readJson(ENQUIRIES_FILE, []);
    enquiries.unshift(newEnquiry);
    await writeJson(ENQUIRIES_FILE, enquiries);

    // Fire-and-forget email notification so response stays fast
    sendEnquiryNotification(newEnquiry).catch((err) => {
      console.warn('[Mailer] Notification skipped/failed:', err.message);
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! We will contact you shortly.',
      enquiryId: newEnquiry.id
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
