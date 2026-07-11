const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    phone: DataTypes.STRING,
    role: {
      type: DataTypes.ENUM('MEMBER', 'ADMIN_FIELD', 'FINANCE', 'MANAGEMENT', 'SUPER_ADMIN'),
      defaultValue: 'MEMBER',
    },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  });
  return User;
};