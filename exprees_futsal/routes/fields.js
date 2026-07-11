const express = require('express');
const router = express.Router();
const fieldController = require('../controllers/fieldController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// ==================== ROUTE PUBLIK (TIDAK PERLU LOGIN) ====================
// Mendapatkan semua lapangan yang aktif
router.get('/', fieldController.getAllFields);

// Mengecek ketersediaan lapangan (fieldId dan date sebagai query params)
router.get('/availability', fieldController.getFieldAvailability);

// Mendapatkan detail satu lapangan berdasarkan ID
router.get('/:id', fieldController.getFieldById);

// ==================== ROUTE ADMIN (HANYA UNTUK ADMIN LAPANGAN & SUPER ADMIN) ====================
// Membuat lapangan baru
router.post('/', auth, roleCheck('ADMIN_FIELD', 'SUPER_ADMIN'), fieldController.createField);

// Mengupdate data lapangan
router.put('/:id', auth, roleCheck('ADMIN_FIELD', 'SUPER_ADMIN'), fieldController.updateField);

// Menghapus lapangan
router.delete('/:id', auth, roleCheck('ADMIN_FIELD', 'SUPER_ADMIN'), fieldController.deleteField);

// Update harga lapangan per jam
router.put('/:id/price', auth, roleCheck('ADMIN_FIELD', 'SUPER_ADMIN'), fieldController.updatePrice);

module.exports = router;