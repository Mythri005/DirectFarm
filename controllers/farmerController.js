const { run, all, get } = require('../database/db');

// Add Product
// Add Product - FIXED: Added default unit
const addProduct = async (req, res) => {
    try {
        const farmerId = req.user.id;
        const { crop_name, category, price, quantity, unit, description, location } = req.body;
        
        // Set default unit if not provided
        const productUnit = unit || 'kg';
        
        // Get image filename if uploaded
        const image = req.file ? `/uploads/products/${req.file.filename}` : null;
        
        const result = await run(
            `INSERT INTO products (farmer_id, crop_name, category, price, quantity, unit, image, description, location) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [farmerId, crop_name, category, parseFloat(price), parseFloat(quantity), productUnit, image, description, location]
        );
        
        res.status(201).json({
            success: true,
            message: 'Product added successfully',
            productId: result.id
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to add product' });
    }
};

// Get Farmer's Products
const getMyProducts = async (req, res) => {
    try {
        const farmerId = req.user.id;
        
        const products = await all(
            'SELECT * FROM products WHERE farmer_id = ? ORDER BY created_at DESC',
            [farmerId]
        );
        
        res.json({
            success: true,
            products
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch products' });
    }
};

// Get Farmer's Orders
const getMyOrders = async (req, res) => {
    try {
        const farmerId = req.user.id;
        
        const orders = await all(
            `SELECT o.*, p.crop_name, p.image, c.name as customer_name, c.phone as customer_phone
             FROM orders o
             JOIN products p ON o.product_id = p.id
             JOIN customers c ON o.customer_id = c.id
             WHERE o.farmer_id = ?
             ORDER BY o.order_date DESC`,
            [farmerId]
        );
        
        res.json({
            success: true,
            orders
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch orders' });
    }
};

// Update Order Status
const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;
        const farmerId = req.user.id;
        
        // Verify order belongs to farmer
        const order = await get('SELECT * FROM orders WHERE id = ? AND farmer_id = ?', [orderId, farmerId]);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        
        await run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
        
        res.json({
            success: true,
            message: 'Order status updated successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to update order status' });
    }
};

// Delete Product
const deleteProduct = async (req, res) => {
    try {
        const { productId } = req.params;
        const farmerId = req.user.id;
        
        // Verify product belongs to farmer
        const product = await get('SELECT * FROM products WHERE id = ? AND farmer_id = ?', [productId, farmerId]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        
        await run('DELETE FROM products WHERE id = ?', [productId]);
        
        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to delete product' });
    }
};

// Edit Product
const editProduct = async (req, res) => {
    try {
        const { productId } = req.params;
        const farmerId = req.user.id;
        const { crop_name, category, price, quantity, unit, description, location } = req.body;
        
        // Verify product belongs to farmer
        const product = await get('SELECT * FROM products WHERE id = ? AND farmer_id = ?', [productId, farmerId]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        
        await run(
            `UPDATE products 
             SET crop_name = ?, category = ?, price = ?, quantity = ?, unit = ?, description = ?, location = ?
             WHERE id = ?`,
            [crop_name, category, parseFloat(price), parseFloat(quantity), unit, description, location, productId]
        );
        
        res.json({
            success: true,
            message: 'Product updated successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to update product' });
    }
};

// Get Dashboard Stats
const getDashboardStats = async (req, res) => {
    try {
        const farmerId = req.user.id;
        
        const totalProducts = await get('SELECT COUNT(*) as count FROM products WHERE farmer_id = ?', [farmerId]);
        const totalOrders = await get('SELECT COUNT(*) as count FROM orders WHERE farmer_id = ?', [farmerId]);
        const pendingOrders = await get('SELECT COUNT(*) as count FROM orders WHERE farmer_id = ? AND status = "pending"', [farmerId]);
        
        const revenue = await get('SELECT SUM(total_price) as total FROM orders WHERE farmer_id = ? AND status != "cancelled"', [farmerId]);
        
        res.json({
            success: true,
            stats: {
                totalProducts: totalProducts.count,
                totalOrders: totalOrders.count,
                pendingOrders: pendingOrders.count,
                totalRevenue: revenue.total || 0
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch stats' });
    }
};

module.exports = {
    addProduct,
    getMyProducts,
    getMyOrders,
    updateOrderStatus,
    deleteProduct,
    editProduct,
    getDashboardStats
};
