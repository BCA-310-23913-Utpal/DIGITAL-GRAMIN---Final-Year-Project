const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/create-employee', authController.createEmployee);

module.exports = router;
