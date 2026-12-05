/**
 * routes/catalogue.js
 * Public read-only catalogue endpoints for services, cars, gallery, and testimonials.
 */

const express = require('express');
const { readJson } = require('../utils/storage');

const router = express.Router();

router.get('/services', async (req, res, next) => {
  try {
    const services = await readJson('services.json', []);
    res.json({ success: true, count: services.length, data: services });
  } catch (err) {
    next(err);
  }
});

router.get('/cars', async (req, res, next) => {
  try {
    const cars = await readJson('cars.json', []);
    res.json({ success: true, count: cars.length, data: cars });
  } catch (err) {
    next(err);
  }
});

router.get('/gallery', async (req, res, next) => {
  try {
    const gallery = await readJson('gallery.json', []);
    res.json({ success: true, count: gallery.length, data: gallery });
  } catch (err) {
    next(err);
  }
});

router.get('/testimonials', async (req, res, next) => {
  try {
    const testimonials = await readJson('testimonials.json', []);
    res.json({ success: true, count: testimonials.length, data: testimonials });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
