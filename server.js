/**
 * server.js
 * Main Express application entry point for Royal Event & Car Rental.
 * Compatible with both traditional Node hosting (Render/Hostinger/VPS) and Vercel Serverless.
 */

require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const { apiLimiter } = require('./middleware/rateLimiter');
const enquiryRoutes = require('./routes/enquiry');
const adminRoutes = require('./routes/admin');
const catalogueRoutes = require('./routes/catalogue');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Trust first proxy (required for accurate rate-limiting behind Vercel / Render / Nginx)
app.set('trust proxy', 1);

// Security Headers via Helmet
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https://images.unsplash.com'],
        frameSrc: ["'self'", 'https://www.google.com', 'https://maps.google.com'],
        connectSrc: ["'self'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

// CORS Configuration
const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(
  cors({
    origin: corsOrigin === '*' ? '*' : corsOrigin.split(',').map((o) => o.trim()),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Body Parsers with strict payload size limit
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));

// Apply general rate limit to all /api routes
app.use('/api', apiLimiter);

// API Routes
app.use('/api', enquiryRoutes);
app.use('/api', adminRoutes);
app.use('/api', catalogueRoutes);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Royal Event & Car Rental API', timestamp: new Date().toISOString() });
});

// Serve Static Frontend Files
const publicDir = path.join(__dirname, 'public');
app.use(
  express.static(publicDir, {
    extensions: ['html'],
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0
  })
);

// Handle 404 for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found.' });
});

// Handle 404 for unknown frontend routes
app.use((req, res) => {
  res.status(404).sendFile(path.join(publicDir, '404.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred. Please try again later.'
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Royal Event & Car Rental server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
