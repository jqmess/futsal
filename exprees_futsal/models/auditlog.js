const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AuditLog = sequelize.define('AuditLog', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: DataTypes.UUID,
    action: DataTypes.STRING,
    entity: DataTypes.STRING,
    entityId: DataTypes.STRING,
    oldValues: DataTypes.JSON,
    newValues: DataTypes.JSON,
    ipAddress: DataTypes.STRING,
  });
  return AuditLog;
};