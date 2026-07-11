const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Payment = sequelize.define('Payment', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    bookingId: DataTypes.UUID,
    userId: DataTypes.UUID,
    amount: DataTypes.FLOAT,
    method: DataTypes.STRING,
    status: DataTypes.STRING,
    transactionId: DataTypes.STRING,
    paymentDate: DataTypes.DATE,
  });
  return Payment;
};