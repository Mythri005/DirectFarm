const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Get all products
router.get('/', productController.getAllProducts);

// Get product by ID
router.get('/:id', productController.getProductById);

// Filter products
router.post('/filter', productController.filterProducts);

// Search products
router.get('/search/:keyword', productController.searchProducts);

// Get products by category
router.get('/category/:category', productController.getProductsByCategory);

// Get featured products
router.get('/featured/list', productController.getFeaturedProducts);

module.exports = router;