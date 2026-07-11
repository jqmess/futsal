const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { upload, validateUploadedFile } = require('../middleware/upload');

// ==================== MANAJEMEN USER (Super Admin only) ====================
router.get('/users', auth, roleCheck('SUPER_ADMIN'), adminController.getUsers);
router.put('/users/:userId/role', auth, roleCheck('SUPER_ADMIN'), adminController.updateUserRole);
router.put('/users/:userId/toggle', auth, roleCheck('SUPER_ADMIN'), adminController.toggleUserActive);

// ==================== MANAJEMEN LAPANGAN (Admin Field & Super Admin) ====================
// Tambahkan validateUploadedFile untuk validasi magic number
router.post('/fields', auth, roleCheck('ADMIN_FIELD', 'SUPER_ADMIN'), upload.single('photo'), validateUploadedFile, adminController.createField);
router.put('/fields/:id', auth, roleCheck('ADMIN_FIELD', 'SUPER_ADMIN'), upload.single('photo'), validateUploadedFile, adminController.updateField);
router.delete('/fields/:id', auth, roleCheck('ADMIN_FIELD', 'SUPER_ADMIN'), adminController.deleteField);
router.put('/fields/:id/price', auth, roleCheck('ADMIN_FIELD', 'SUPER_ADMIN'), adminController.updateFieldPrice);

// ==================== KONFIGURASI SISTEM (Super Admin only) ====================
router.get('/config', auth, roleCheck('SUPER_ADMIN'), adminController.getConfig);
router.put('/config', auth, roleCheck('SUPER_ADMIN'), adminController.updateConfig);

module.exports = router;