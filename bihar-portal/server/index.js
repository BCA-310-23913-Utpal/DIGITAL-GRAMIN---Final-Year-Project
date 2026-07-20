require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { connectDB, sequelize } = require('./config/db');

// Models
const User = require('./models/User');
const Project = require('./models/Project');
const Complaint = require('./models/Complaint');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Bihar Governance Portal API is Running' });
});

// Sync Database & Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  
  // In development, you might use { force: true } to reset DB, or { alter: true }
  await sequelize.sync({ alter: true });
  console.log('📦 Database Models Synced.');

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

startServer();
