const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateFarmer, authenticateCustomer } = require('../middleware/authMiddleware');

// Track order (public - just need order number)
router.get('/track/:orderNumber', orderController.trackOrder);

// Get order status
router.get('/:orderId/status', orderController.getOrderStatus);

// Customer cancels order
router.put('/:orderId/cancel', authenticateCustomer, orderController.cancelOrder);

// Get all orders (admin view - for future)
router.get('/admin/all', orderController.getAllOrders);

module.exports = router;