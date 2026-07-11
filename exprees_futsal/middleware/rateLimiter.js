const rateLimit = require('express-rate-limit');

/**
 * Rate limiter untuk endpoint login
 * Mencegah brute force attack
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 5, // 5 percobaan login
  message: {
    message: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  skipSuccessfulRequests: false, // Tetap count successful requests
  skipFailedRequests: false, // Tetap count failed requests
});

/**
 * Rate limiter untuk endpoint register
 * Mencegah spam registrasi
 */
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 jam
  max: 3, // 3 registrasi per jam per IP
  message: {
    message: 'Terlalu banyak registrasi dari IP ini. Silakan coba lagi dalam 1 jam.',
    retryAfter: '1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter untuk API umum
 * Mencegah DoS attack
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 100, // 100 requests per 15 menit
  message: {
    message: 'Terlalu banyak request dari IP ini. Silakan coba lagi nanti.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter untuk endpoint payment
 * Lebih ketat karena sensitive
 */
const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 10, // 10 payment transactions per 15 menit
  message: {
    message: 'Terlalu banyak transaksi pembayaran. Silakan coba lagi nanti.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  loginLimiter,
  registerLimiter,
  apiLimiter,
  paymentLimiter
};
