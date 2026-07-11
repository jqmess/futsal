const { User, Field } = require('../models');
const fs = require('fs');
const path = require('path');

// ==================== MANAJEMEN USER ====================

// Get all users (Super Admin only)
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// Update user role (Super Admin only)
exports.updateUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.role = role;
    await user.save();
    res.json({ id: user.id, email: user.email, role: user.role });
  } catch (error) {
    next(error);
  }
};

// Toggle user active status (Super Admin only)
exports.toggleUserActive = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = isActive;
    await user.save();
    res.json({ id: user.id, email: user.email, isActive: user.isActive });
  } catch (error) {
    next(error);
  }
};

// ==================== MANAJEMEN LAPANGAN (dengan upload file) ====================

// Create field (Admin Field / Super Admin)
exports.createField = async (req, res, next) => {
  try {
    const { name, description, facilities, pricePerHour } = req.body;
    let photoUrl = null;
    if (req.file) {
      photoUrl = `/uploads/${req.file.filename}`;
    }
    const field = await Field.create({
      name,
      description,
      facilities,
      photoUrl,
      pricePerHour: parseFloat(pricePerHour),
    });
    res.status(201).json(field);
  } catch (error) {
    next(error);
  }
};

// Update field (Admin Field / Super Admin)
exports.updateField = async (req, res, next) => {
  try {
    const { id } = req.params;
    const field = await Field.findByPk(id);
    if (!field) return res.status(404).json({ message: 'Field not found' });

    const { name, description, facilities, pricePerHour, isActive } = req.body;
    if (name !== undefined) field.name = name;
    if (description !== undefined) field.description = description;
    if (facilities !== undefined) field.facilities = facilities;
    if (pricePerHour !== undefined) field.pricePerHour = parseFloat(pricePerHour);
    if (isActive !== undefined) field.isActive = isActive;

    // Jika ada file baru, hapus file lama lalu simpan yang baru
    if (req.file) {
      if (field.photoUrl) {
        const oldPath = path.join(__dirname, '..', field.photoUrl);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      field.photoUrl = `/uploads/${req.file.filename}`;
    }

    await field.save();
    res.json(field);
  } catch (error) {
    next(error);
  }
};

// Delete field (Admin Field / Super Admin)
exports.deleteField = async (req, res, next) => {
  try {
    const { id } = req.params;
    const field = await Field.findByPk(id);
    if (!field) return res.status(404).json({ message: 'Field not found' });
    // Hapus file gambar jika ada
    if (field.photoUrl) {
      const imagePath = path.join(__dirname, '..', field.photoUrl);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    await field.destroy();
    res.json({ message: 'Field deleted' });
  } catch (error) {
    next(error);
  }
};

// Update field price only (Admin Field / Super Admin)
exports.updateFieldPrice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { pricePerHour } = req.body;
    const field = await Field.findByPk(id);
    if (!field) return res.status(404).json({ message: 'Field not found' });
    field.pricePerHour = parseFloat(pricePerHour);
    await field.save();
    res.json(field);
  } catch (error) {
    next(error);
  }
};

// ==================== KONFIGURASI SISTEM ====================

let systemConfig = {
  maintenance: false,
  maxBookingDays: 7,
  bookingOpenHour: 8,
  bookingCloseHour: 22,
};

exports.getConfig = async (req, res, next) => {
  try {
    res.json(systemConfig);
  } catch (error) {
    next(error);
  }
};

exports.updateConfig = async (req, res, next) => {
  try {
    systemConfig = { ...systemConfig, ...req.body };
    res.json(systemConfig);
  } catch (error) {
    next(error);
  }
};