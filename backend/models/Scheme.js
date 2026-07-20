const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Scheme = sequelize.define('Scheme', {
  name: { type: DataTypes.STRING, allowNull: false },
  benefit: { type: DataTypes.STRING, allowNull: false },
  eligibility: { type: DataTypes.TEXT, allowNull: false },
  documents: { type: DataTypes.TEXT, allowNull: false }
});

module.exports = Scheme;
