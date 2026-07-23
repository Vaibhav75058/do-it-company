const rateLimit = require('express-rate-limit');

// Global rate limiter for general API routes (DDoS Protection)
exports.globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 300 : 10000, // 300 requests per 15 min per IP in prod
  message: {
    success: false,
    message: 'Too many requests from this IP address, please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for sensitive actions (Payments, Profile Updates)
exports.strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 30 : 1000,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Dedicated Auth Rate Limiter (Brute Force Protection for Login / Admin Login / Signup)
exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 10 : 500, // Max 10 failed/successful login attempts per 15 minutes in prod
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes for security reasons.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

