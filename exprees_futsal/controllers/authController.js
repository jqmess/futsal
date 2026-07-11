const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Registrasi member baru
exports.register = async (req, res, next) => {
  try {
    const { email, password, name, phone } = req.body;

    // Cek apakah email sudah terdaftar
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Buat user baru dengan role MEMBER
    const user = await User.create({
      email,
      password: hashedPassword,
      name,
      phone,
      role: 'MEMBER',
      isActive: true,
    });

    // Generate JWT token
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    // Kirim response (jangan kirim password)
    const userResponse = user.toJSON();
    delete userResponse.password;
    res.status(201).json({ user: userResponse, token });
  } catch (error) {
    next(error);
  }
};

// Login user
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Cari user berdasarkan email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Verifikasi password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Cek apakah akun aktif
    if (!user.isActive) {
      return res.status(401).json({ message: 'Account disabled' });
    }

    // Generate token
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    // Kirim response (jangan kirim password)
    const userResponse = user.toJSON();
    delete userResponse.password;
    res.json({ user: userResponse, token });
  } catch (error) {
    next(error);
  }
};

// Mendapatkan profil user yang sedang login (butuh token)
exports.getProfile = async (req, res, next) => {
  try {
    // req.user sudah di-set oleh middleware auth
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
    });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};