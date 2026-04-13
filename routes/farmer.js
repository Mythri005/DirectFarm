const express = require('express');
const router = express.Router();
const farmerController = require('../controllers/farmerController');
const { authenticateFarmer } = require('../middleware/authMiddleware');
const { uploadProductImage } = require('../middleware/uploadMiddleware');

// Add product (with image upload)
router.post('/add-product', authenticateFarmer, uploadProductImage.single('image'), farmerController.addProduct);

// Get farmer products
router.get('/my-products', authenticateFarmer, farmerController.getMyProducts);

// Get farmer orders
router.get('/my-orders', authenticateFarmer, farmerController.getMyOrders);

// Update order status
router.put('/order/:orderId/status', authenticateFarmer, farmerController.updateOrderStatus);

// Delete product
router.delete('/product/:productId', authenticateFarmer, farmerController.deleteProduct);

// Edit product
router.put('/product/:productId', authenticateFarmer, farmerController.editProduct);

// Get dashboard stats
router.get('/dashboard-stats', authenticateFarmer, farmerController.getDashboardStats);

module.exports = router;