const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Register routes
router.post('/register/farmer', authController.registerFarmer);
router.post('/register/customer', authController.registerCustomer);

// Login routes
router.post('/login/farmer', authController.loginFarmer);
router.post('/login/customer', authController.loginCustomer);

// Logout
router.post('/logout', authController.logout);

module.exports = router;