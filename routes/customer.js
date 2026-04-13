const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { authenticateCustomer } = require('../middleware/authMiddleware');

// Add to cart
router.post('/add-to-cart', authenticateCustomer, customerController.addToCart);

// Get cart
router.get('/cart', authenticateCustomer, customerController.getCart);

// Remove from cart
router.delete('/cart/:itemId', authenticateCustomer, customerController.removeFromCart);

// Update cart quantity
router.put('/cart/:itemId', authenticateCustomer, customerController.updateCartQuantity);

// Place order
router.post('/place-order', authenticateCustomer, customerController.placeOrder);

// Get customer orders
router.get('/my-orders', authenticateCustomer, customerController.getMyOrders);

// Get order details
router.get('/order/:orderId', authenticateCustomer, customerController.getOrderDetails);

// Get dashboard stats
router.get('/dashboard-stats', authenticateCustomer, customerController.getCustomerStats);

module.exports = router;