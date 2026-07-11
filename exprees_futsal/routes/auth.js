const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const { loginLimiter, registerLimiter } = require('../middleware/rateLimiter');

// Endpoint registrasi (public) - dengan rate limiting
router.post('/register', registerLimiter, authController.register);

// Endpoint login (public) - dengan rate limiting
router.post('/login', loginLimiter, authController.login);

// Endpoint mendapatkan profil user yang sedang login (butuh token)
router.get('/profile', authMiddleware, authController.getProfile);

module.exports = router;