const { Field, Schedule } = require('../models');
const { Op } = require('sequelize');

// Mendapatkan semua lapangan yang aktif (public)
exports.getAllFields = async (req, res, next) => {
  try {
    const fields = await Field.findAll({
      where: { isActive: true },
      attributes: { exclude: ['createdAt', 'updatedAt'] },
      order: [['name', 'ASC']]
    });
    res.json(fields);
  } catch (error) {
    next(error);
  }
};

// Mendapatkan detail satu lapangan berdasarkan ID
exports.getFieldById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const field = await Field.findByPk(id, {
      attributes: { exclude: ['createdAt', 'updatedAt'] }
    });
    if (!field) return res.status(404).json({ message: 'Field not found' });
    res.json(field);
  } catch (error) {
    next(error);
  }
};

// Mengecek ketersediaan lapangan untuk tanggal tertentu
exports.getFieldAvailability = async (req, res, next) => {
  try {
    const { fieldId, date } = req.query;
    if (!fieldId || !date) {
      return res.status(400).json({ message: 'fieldId and date are required' });
    }

    // Dapatkan harga lapangan
    const field = await Field.findByPk(fieldId);
    if (!field) return res.status(404).json({ message: 'Field not found' });

    // Cari schedule yang sudah terbooking pada tanggal tersebut
    const bookedSchedules = await Schedule.findAll({
      where: {
        fieldId,
        date,
        isBooked: true
      },
      attributes: ['startHour']
    });

    const bookedHours = bookedSchedules.map(s => s.startHour);

    // Asumsikan jam operasional 08:00 - 22:00
    const operatingHours = Array.from({ length: 15 }, (_, i) => i + 8); // 8 sampai 22
    const availability = operatingHours.map(hour => ({
      hour,
      isAvailable: !bookedHours.includes(hour),
      pricePerHour: field.pricePerHour
    }));

    res.json(availability);
  } catch (error) {
    next(error);
  }
};

// === ADMIN ONLY ===
// Membuat lapangan baru (ADMIN_FIELD / SUPER_ADMIN)
exports.createField = async (req, res, next) => {
  try {
    const { name, description, facilities, photoUrl, pricePerHour } = req.body;
    if (!name || pricePerHour === undefined) {
      return res.status(400).json({ message: 'Name and pricePerHour are required' });
    }
    const field = await Field.create({
      name,
      description,
      facilities,
      photoUrl,
      pricePerHour: parseFloat(pricePerHour)
    });
    res.status(201).json(field);
  } catch (error) {
    next(error);
  }
};

// Mengupdate data lapangan (ADMIN_FIELD / SUPER_ADMIN)
exports.updateField = async (req, res, next) => {
  try {
    const { id } = req.params;
    const field = await Field.findByPk(id);
    if (!field) return res.status(404).json({ message: 'Field not found' });

    const { name, description, facilities, photoUrl, pricePerHour, isActive } = req.body;
    if (name !== undefined) field.name = name;
    if (description !== undefined) field.description = description;
    if (facilities !== undefined) field.facilities = facilities;
    if (photoUrl !== undefined) field.photoUrl = photoUrl;
    if (pricePerHour !== undefined) field.pricePerHour = parseFloat(pricePerHour);
    if (isActive !== undefined) field.isActive = isActive;

    await field.save();
    res.json(field);
  } catch (error) {
    next(error);
  }
};

// Menghapus lapangan (ADMIN_FIELD / SUPER_ADMIN)
exports.deleteField = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Field.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ message: 'Field not found' });
    res.json({ message: 'Field deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Update harga lapangan (ADMIN_FIELD / SUPER_ADMIN)
exports.updatePrice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { pricePerHour } = req.body;
    if (pricePerHour === undefined) {
      return res.status(400).json({ message: 'pricePerHour is required' });
    }
    const field = await Field.findByPk(id);
    if (!field) return res.status(404).json({ message: 'Field not found' });
    field.pricePerHour = parseFloat(pricePerHour);
    await field.save();
    res.json(field);
  } catch (error) {
    next(error);
  }
};