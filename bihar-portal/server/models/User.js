const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primary_key: true
  },
  username: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('ADMIN', 'EMPLOYEE'),
    defaultValue: 'EMPLOYEE'
  },
  assignedDistrict: {
    type: DataTypes.STRING,
    allowNull: true // Only for Employees
  },
  assignedBlock: {
    type: DataTypes.STRING,
    allowNull: true // Only for Employees
  },
  assignedVillage: {
    type: DataTypes.STRING,
    allowNull: true // Only for Employees
  }
});

module.exports = User;
