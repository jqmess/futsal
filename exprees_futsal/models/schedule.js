const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Schedule = sequelize.define('Schedule', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    fieldId: { type: DataTypes.UUID, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    startHour: { type: DataTypes.INTEGER, allowNull: false },
    endHour: { type: DataTypes.INTEGER, allowNull: false },
    isBooked: { type: DataTypes.BOOLEAN, defaultValue: false },
  });
  return Schedule;
};