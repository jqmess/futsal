const express = require('express');
const router = express.Router();
const { User } = require('../models');

/**
 * SETUP ROUTE - HANYA UNTUK INITIAL SETUP
 * Route ini untuk membuat super admin pertama
 * Setelah ada super admin, route ini tidak akan berfungsi lagi
 */

// Endpoint untuk promote user pertama menjadi SUPER_ADMIN
// Hanya berfungsi jika belum ada SUPER_ADMIN
router.post('/promote-first-admin', async (req, res, next) => {
  try {
    const { email, secretKey } = req.body;

    // Secret key untuk keamanan (ganti di production!)
    const SETUP_SECRET = process.env.SETUP_SECRET || 'futsal-setup-secret-2026';

    if (secretKey !== SETUP_SECRET) {
      return res.status(403).json({ 
        message: 'Invalid secret key' 
      });
    }

    // Cek apakah sudah ada SUPER_ADMIN
    const existingSuperAdmin = await User.findOne({ 
      where: { role: 'SUPER_ADMIN' } 
    });

    if (existingSuperAdmin) {
      return res.status(400).json({ 
        message: 'Super admin already exists. This endpoint is disabled.',
        existingSuperAdmin: {
          email: existingSuperAdmin.email,
          name: existingSuperAdmin.name
        }
      });
    }

    // Cari user berdasarkan email
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found. Please register first.' 
      });
    }

    // Update role menjadi SUPER_ADMIN
    user.role = 'SUPER_ADMIN';
    await user.save();

    res.json({
      message: 'User successfully promoted to SUPER_ADMIN',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isActive: user.isActive
      },
      note: 'This endpoint is now disabled. Use /api/admin/users/:userId/role for future role updates.'
    });

  } catch (error) {
    next(error);
  }
});

// Health check untuk setup
router.get('/status', async (req, res) => {
  try {
    const superAdminExists = await User.findOne({ 
      where: { role: 'SUPER_ADMIN' } 
    });

    const totalUsers = await User.count();

    res.json({
      setupComplete: !!superAdminExists,
      superAdminExists: !!superAdminExists,
      totalUsers,
      message: superAdminExists 
        ? 'System is ready. Super admin exists.' 
        : 'System needs setup. Please promote first admin.'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Endpoint untuk otomatis generate/reset semua 5 akun demo role
const bcrypt = require('bcryptjs');
router.post('/seed-all', async (req, res, next) => {
  try {
    const passwordHash = await bcrypt.hash('admin123', 10);
    const demoUsers = [
      {
        email: 'superadmin@futsal.com',
        name: 'Super Admin',
        phone: '08111111111',
        role: 'SUPER_ADMIN',
        isActive: true,
        password: passwordHash
      },
      {
        email: 'adminfield@futsal.com',
        name: 'Admin Lapangan',
        phone: '08122222222',
        role: 'ADMIN_FIELD',
        isActive: true,
        password: passwordHash
      },
      {
        email: 'finance@futsal.com',
        name: 'Finance Manager',
        phone: '08133333333',
        role: 'FINANCE',
        isActive: true,
        password: passwordHash
      },
      {
        email: 'manager@futsal.com',
        name: 'Manager',
        phone: '08144444444',
        role: 'MANAGEMENT',
        isActive: true,
        password: passwordHash
      },
      {
        email: 'member@futsal.com',
        name: 'John Doe',
        phone: '08155555555',
        role: 'MEMBER',
        isActive: true,
        password: passwordHash
      }
    ];

    const results = [];
    for (const u of demoUsers) {
      const [user, created] = await User.findOrCreate({
        where: { email: u.email },
        defaults: u
      });
      if (!created) {
        user.password = u.password;
        user.role = u.role;
        user.name = u.name;
        user.phone = u.phone;
        user.isActive = u.isActive;
        await user.save();
      }
      results.push({ email: user.email, name: user.name, role: user.role, created });
    }

    res.json({
      message: 'Demo users seeded/reset successfully',
      users: results
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

