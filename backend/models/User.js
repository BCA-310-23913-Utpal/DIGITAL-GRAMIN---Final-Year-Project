const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  username: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('ADMIN', 'EMPLOYEE'), defaultValue: 'EMPLOYEE' },
  district: { type: DataTypes.STRING }, // Assigned for Employee
  block: { type: DataTypes.STRING },    // Assigned for Employee
  village: { type: DataTypes.STRING }   // Assigned for Employee
});

module.exports = User;
