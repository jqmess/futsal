const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// Semua route booking memerlukan autentikasi
router.use(auth);

// Membuat booking baru (member)
router.post('/', bookingController.createBooking);

// Mendapatkan daftar booking milik user yang login (member & admin)
router.get('/my-bookings', bookingController.getUserBookings);

// Mendapatkan semua booking di sistem (untuk admin/finance/super admin)
router.get('/', roleCheck('ADMIN_FIELD', 'FINANCE', 'SUPER_ADMIN'), bookingController.getAllBookings);


// Konfirmasi pembayaran (hanya ADMIN_FIELD, FINANCE, SUPER_ADMIN)
router.put('/:bookingId/confirm', roleCheck('ADMIN_FIELD', 'FINANCE', 'SUPER_ADMIN'), bookingController.confirmPayment);

// Membatalkan booking (pemilik booking atau admin)
router.put('/:bookingId/cancel', bookingController.cancelBooking);

// Mengubah jadwal booking (pemilik booking atau admin)
router.put('/:bookingId/reschedule', bookingController.rescheduleBooking);

module.exports = router;