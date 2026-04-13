const { run, all, get } = require('../database/db');

// Track Order
const trackOrder = async (req, res) => {
    try {
        const { orderNumber } = req.params;
        
        const order = await get(
            `SELECT o.*, p.crop_name, p.image, f.name as farmer_name, f.phone as farmer_phone,
             c.name as customer_name
             FROM orders o
             JOIN products p ON o.product_id = p.id
             JOIN farmers f ON o.farmer_id = f.id
             JOIN customers c ON o.customer_id = c.id
             WHERE o.order_number = ?`,
            [orderNumber]
        );
        
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        
        res.json({
            success: true,
            order
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to track order' });
    }
};

// Get Order Status
const getOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        
        const order = await get('SELECT id, order_number, status, order_date FROM orders WHERE id = ?', [orderId]);
        
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        
        const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
        const currentStep = statusSteps.indexOf(order.status);
        
        res.json({
            success: true,
            order: {
                ...order,
                currentStep,
                statusSteps
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to get order status' });
    }
};

// Cancel Order
const cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const customerId = req.user.id;
        
        const order = await get('SELECT * FROM orders WHERE id = ? AND customer_id = ?', [orderId, customerId]);
        
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        
        if (order.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'Cannot cancel order at this stage' });
        }
        
        await run('UPDATE orders SET status = ? WHERE id = ?', ['cancelled', orderId]);
        
        // Restore product quantity
        await run('UPDATE products SET quantity = quantity + ? WHERE id = ?', [order.quantity, order.product_id]);
        
        res.json({
            success: true,
            message: 'Order cancelled successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to cancel order' });
    }
};

// Get All Orders (Admin)
const getAllOrders = async (req, res) => {
    try {
        const orders = await all(
            `SELECT o.*, p.crop_name, f.name as farmer_name, c.name as customer_name
             FROM orders o
             JOIN products p ON o.product_id = p.id
             JOIN farmers f ON o.farmer_id = f.id
             JOIN customers c ON o.customer_id = c.id
             ORDER BY o.order_date DESC
             LIMIT 50`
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

module.exports = {
    trackOrder,
    getOrderStatus,
    cancelOrder,
    getAllOrders
};