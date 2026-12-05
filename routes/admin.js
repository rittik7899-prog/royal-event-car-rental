/**
 * routes/admin.js
 * Password-protected Admin APIs for viewing, searching, updating, deleting, and exporting enquiries.
 */

const express = require('express');
const { readJson, writeJson } = require('../utils/storage');
const { verifyAdminPassword, issueAdminToken, requireAdmin } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');
const { escapeCsvCell } = require('../utils/sanitize');

const router = express.Router();
const ENQUIRIES_FILE = 'enquiries.json';

/**
 * POST /api/admin/login
 * Authenticates admin password against .env ADMIN_PASSWORD and returns a signed token.
 */
router.post('/admin/login', loginLimiter, (req, res) => {
  const { password } = req.body || {};
  if (!verifyAdminPassword(password)) {
    return res.status(401).json({
      success: false,
      message: 'Invalid admin password.'
    });
  }

  const { token, expiresAt } = issueAdminToken();
  res.json({
    success: true,
    token,
    expiresAt
  });
});

/**
 * GET /api/enquiries
 * Lists all enquiries (supports optional ?search= and ?status= query filters).
 */
router.get('/enquiries', requireAdmin, async (req, res, next) => {
  try {
    let enquiries = await readJson(ENQUIRIES_FILE, []);
    const search = (req.query.search || '').toString().trim().toLowerCase();
    const status = (req.query.status || '').toString().trim();

    if (status && status !== 'All') {
      enquiries = enquiries.filter((item) => item.status === status);
    }

    if (search) {
      enquiries = enquiries.filter((item) =>
        [item.id, item.name, item.phone, item.email, item.service, item.location, item.message]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(search))
      );
    }

    res.json({
      success: true,
      count: enquiries.length,
      data: enquiries
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/enquiries/:id
 * Updates enquiry status (e.g., "New" -> "Contacted").
 */
router.patch('/enquiries/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    const allowedStatuses = ['New', 'Contacted', 'Booked', 'Archived'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value.'
      });
    }

    const enquiries = await readJson(ENQUIRIES_FILE, []);
    const index = enquiries.findIndex((item) => item.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.'
      });
    }

    enquiries[index].status = status;
    enquiries[index].updatedAt = new Date().toISOString();
    await writeJson(ENQUIRIES_FILE, enquiries);

    res.json({
      success: true,
      data: enquiries[index]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/enquiries/:id
 * Deletes an enquiry record.
 */
router.delete('/enquiries/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const enquiries = await readJson(ENQUIRIES_FILE, []);
    const filtered = enquiries.filter((item) => item.id !== id);

    if (filtered.length === enquiries.length) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.'
      });
    }

    await writeJson(ENQUIRIES_FILE, filtered);
    res.json({
      success: true,
      message: 'Enquiry deleted.'
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/enquiries/export
 * Exports all enquiries as a downloadable CSV file.
 */
router.get('/enquiries/export', requireAdmin, async (req, res, next) => {
  try {
    const enquiries = await readJson(ENQUIRIES_FILE, []);
    const headers = ['ID', 'Name', 'Phone', 'Email', 'Service', 'Event Date', 'Location', 'Message', 'Status', 'Created At'];
    const rows = enquiries.map((item) =>
      [
        item.id,
        item.name,
        `+91 ${item.phone}`,
        item.email || '',
        item.service,
        item.eventDate,
        item.location,
        item.message || '',
        item.status,
        item.createdAt
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
    const filename = `royal-enquiries-${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
