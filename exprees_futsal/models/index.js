const { sequelize } = require('../config/config');
const User = require('./user')(sequelize);
const Field = require('./field')(sequelize);
const Schedule = require('./schedule')(sequelize);
const Booking = require('./booking')(sequelize);
const Payment = require('./payment')(sequelize);
const AuditLog = require('./auditlog')(sequelize);


// Relasi
User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });
User.hasMany(Payment, { foreignKey: 'userId', as: 'payments' });
User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs' });

Field.hasMany(Schedule, { foreignKey: 'fieldId', as: 'Schedules' });
Field.hasMany(Booking, { foreignKey: 'fieldId', as: 'bookings' });

Schedule.belongsTo(Field, { foreignKey: 'fieldId', as: 'Field' });
Schedule.hasOne(Booking, { foreignKey: 'scheduleId', as: 'booking' });

Booking.belongsTo(User, { foreignKey: 'userId', as: 'User' });
Booking.belongsTo(Field, { foreignKey: 'fieldId', as: 'Field' });
Booking.belongsTo(Schedule, { foreignKey: 'scheduleId', as: 'Schedule' });
Booking.hasMany(Payment, { foreignKey: 'bookingId', as: 'payments' });

Payment.belongsTo(Booking, { foreignKey: 'bookingId', as: 'Booking' });
Payment.belongsTo(User, { foreignKey: 'userId', as: 'User' });

AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'User' });

module.exports = {
  sequelize,
  User,
  Field,
  Schedule,
  Booking,
  Payment,
  AuditLog,
};