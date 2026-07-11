const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Booking = sequelize.define('Booking', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: DataTypes.UUID,
    fieldId: DataTypes.UUID,
    scheduleId: { type: DataTypes.UUID, unique: true },
    bookingDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    playDate: DataTypes.DATEONLY,
    startHour: DataTypes.INTEGER,
    endHour: DataTypes.INTEGER,
    totalPrice: DataTypes.FLOAT,
    status: {
      type: DataTypes.ENUM('PENDING_PAYMENT', 'PAID', 'CONFIRMED', 'CANCELLED', 'RESCHEDULED'),
      defaultValue: 'PENDING_PAYMENT',
    },
    paymentId: DataTypes.STRING,
    cancellationReason: DataTypes.TEXT,
    rescheduleToId: DataTypes.STRING,
  });
  return Booking;
};