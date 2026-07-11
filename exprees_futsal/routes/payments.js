const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { paymentLimiter } = require('../middleware/rateLimiter');

// Membuat transaksi pembayaran - dengan rate limiting
router.post('/create-transaction', auth, paymentLimiter, paymentController.createTransaction);

// Webhook dari payment gateway (Midtrans/Xendit) - tidak perlu auth karena dipanggil oleh gateway
router.post('/webhook', paymentController.webhookHandler);

// Mendapatkan status pembayaran berdasarkan bookingId (member atau admin)
router.get('/status/:bookingId', auth, paymentController.getPaymentStatus);

// (Opsional) Konfirmasi pembayaran manual oleh admin (untuk metode cash)
router.put('/confirm/:paymentId', auth, roleCheck('ADMIN_FIELD', 'FINANCE', 'SUPER_ADMIN'), paymentController.confirmManualPayment);

module.exports = router;