'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    // Hash password
    const adminPassword = await bcrypt.hash('admin123', 10);
    const memberPassword = await bcrypt.hash('member123', 10);

    // Insert data
    await queryInterface.bulkInsert('Users', [
      {
        id: '11111111-1111-1111-1111-111111111111',
        email: 'admin@futsal.com',
        password: adminPassword,
        name: 'Super Admin',
        phone: '081234567890',
        role: 'SUPER_ADMIN',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        email: 'member@example.com',
        password: memberPassword,
        name: 'Regular Member',
        phone: '082345678901',
        role: 'MEMBER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ], {});
  },

  async down(queryInterface, Sequelize) {
    // Hapus data yang sudah ditambahkan
    await queryInterface.bulkDelete('Users', {
      email: { [Sequelize.Op.in]: ['admin@futsal.com', 'member@example.com'] }
    }, {});
  }
};