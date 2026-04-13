const { get, run, all } = require('../database/db');

class OrderModel {
    static async createOrder(orderData) {
        const { order_number, customer_id, farmer_id, product_id, quantity, total_price, payment_method, shipping_address } = orderData;
        return await run(
            `INSERT INTO orders (order_number, customer_id, farmer_id, product_id, quantity, total_price, payment_method, shipping_address)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [order_number, customer_id, farmer_id, product_id, quantity, total_price, payment_method, shipping_address]
        );
    }
    
    static async getOrderById(id) {
        return await get(
            `SELECT o.*, p.crop_name, p.image, f.name as farmer_name, f.phone as farmer_phone,
             c.name as customer_name, c.phone as customer_phone
             FROM orders o
             JOIN products p ON o.product_id = p.id
             JOIN farmers f ON o.farmer_id = f.id
             JOIN customers c ON o.customer_id = c.id
             WHERE o.id = ?`,
            [id]
        );
    }
    
    static async getOrderByNumber(orderNumber) {
        return await get(
            `SELECT o.*, p.crop_name, p.image, f.name as farmer_name, f.phone as farmer_phone,
             c.name as customer_name
             FROM orders o
             JOIN products p ON o.product_id = p.id
             JOIN farmers f ON o.farmer_id = f.id
             JOIN customers c ON o.customer_id = c.id
             WHERE o.order_number = ?`,
            [orderNumber]
        );
    }
    
    static async getOrdersByFarmer(farmerId) {
        return await all(
            `SELECT o.*, p.crop_name, p.image, c.name as customer_name, c.phone as customer_phone
             FROM orders o
             JOIN products p ON o.product_id = p.id
             JOIN customers c ON o.customer_id = c.id
             WHERE o.farmer_id = ?
             ORDER BY o.order_date DESC`,
            [farmerId]
        );
    }
    
    static async getOrdersByCustomer(customerId) {
        return await all(
            `SELECT o.*, p.crop_name, p.image, f.name as farmer_name
             FROM orders o
             JOIN products p ON o.product_id = p.id
             JOIN farmers f ON o.farmer_id = f.id
             WHERE o.customer_id = ?
             ORDER BY o.order_date DESC`,
            [customerId]
        );
    }
    
    static async updateOrderStatus(orderId, status) {
        return await run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
    }
    
    static async cancelOrder(orderId) {
        const order = await this.getOrderById(orderId);
        if (order && order.status === 'pending') {
            await run('UPDATE orders SET status = ? WHERE id = ?', ['cancelled', orderId]);
            await run('UPDATE products SET quantity = quantity + ? WHERE id = ?', [order.quantity, order.product_id]);
            return true;
        }
        return false;
    }
    
    static async getFarmerStats(farmerId) {
        const totalOrders = await get('SELECT COUNT(*) as count FROM orders WHERE farmer_id = ?', [farmerId]);
        const totalRevenue = await get('SELECT SUM(total_price) as total FROM orders WHERE farmer_id = ? AND status != "cancelled"', [farmerId]);
        const pendingOrders = await get('SELECT COUNT(*) as count FROM orders WHERE farmer_id = ? AND status = "pending"', [farmerId]);
        
        return {
            totalOrders: totalOrders.count,
            totalRevenue: totalRevenue.total || 0,
            pendingOrders: pendingOrders.count
        };
    }
}

module.exports = OrderModel;