const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Project = sequelize.define('Project', {
  projectId: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  department: { type: DataTypes.STRING, allowNull: false },
  district: { type: DataTypes.STRING, allowNull: false },
  block: { type: DataTypes.STRING, allowNull: false },
  village: { type: DataTypes.STRING, allowNull: false },
  startDate: { type: DataTypes.DATE, allowNull: false },
  status: { type: DataTypes.ENUM('Planned', 'Ongoing', 'Completed'), defaultValue: 'Planned' },
  progress: { type: DataTypes.INTEGER, defaultValue: 0 }
});

module.exports = Project;
