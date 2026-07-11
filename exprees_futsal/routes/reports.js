const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// Semua endpoint laporan membutuhkan autentikasi
router.use(auth);

// Dashboard statistik utama (MANAGEMENT, FINANCE, SUPER_ADMIN)
router.get('/dashboard-stats', roleCheck('MANAGEMENT', 'FINANCE', 'SUPER_ADMIN'), reportController.getDashboardStats);

// Data booking per hari (trend) - MANAGEMENT, FINANCE, SUPER_ADMIN
router.get('/daily-booking', roleCheck('MANAGEMENT', 'FINANCE', 'SUPER_ADMIN'), reportController.getDailyBooking);

// Laporan keuangan (FINANCE, SUPER_ADMIN)
router.get('/financial', roleCheck('FINANCE', 'SUPER_ADMIN'), reportController.getFinancialReport);

// Laporan detail booking (MANAGEMENT, FINANCE, SUPER_ADMIN)
router.get('/booking', roleCheck('MANAGEMENT', 'FINANCE', 'SUPER_ADMIN'), reportController.getBookingReport);

// Laporan okupansi per lapangan (MANAGEMENT, SUPER_ADMIN)
router.get('/occupancy', roleCheck('MANAGEMENT', 'SUPER_ADMIN'), reportController.getOccupancyReport);

// Top member (MANAGEMENT, SUPER_ADMIN)
router.get('/top-members', roleCheck('MANAGEMENT', 'SUPER_ADMIN'), reportController.getTopMembers);

// Export laporan ke Excel (FINANCE, SUPER_ADMIN)
router.get('/export-excel', roleCheck('FINANCE', 'SUPER_ADMIN'), reportController.exportExcel);

module.exports = router;