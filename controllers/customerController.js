const { run, all, get } = require('../database/db');

// Add to Cart
const addToCart = async (req, res) => {
    try {
        const customerId = req.user.id;
        const { productId, quantity } = req.body;
        
        console.log('Add to cart:', { customerId, productId, quantity });
        
        // Check if product exists and has enough quantity
        const product = await get('SELECT * FROM products WHERE id = ? AND status = "available"', [productId]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        
        if (product.quantity < quantity) {
            return res.status(400).json({ success: false, message: 'Not enough stock available' });
        }
        
        // Check if item already in cart
        const existing = await get(
            'SELECT * FROM cart WHERE customer_id = ? AND product_id = ?',
            [customerId, productId]
        );
        
        if (existing) {
            await run(
                'UPDATE cart SET quantity = quantity + ? WHERE id = ?',
                [quantity, existing.id]
            );
        } else {
            await run(
                'INSERT INTO cart (customer_id, product_id, quantity) VALUES (?, ?, ?)',
                [customerId, productId, quantity]
            );
        }
        
        res.json({
            success: true,
            message: 'Added to cart successfully'
        });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ success: false, message: 'Failed to add to cart: ' + error.message });
    }
};

// Get Cart
const getCart = async (req, res) => {
    try {
        const customerId = req.user.id;
        
        console.log('Get cart for customer:', customerId);
        
        const cartItems = await all(
            `SELECT c.*, p.crop_name, p.price, p.image, p.farmer_id, f.name as farmer_name, p.quantity as stock_quantity
             FROM cart c
             JOIN products p ON c.product_id = p.id
             JOIN farmers f ON p.farmer_id = f.id
             WHERE c.customer_id = ?`,
            [customerId]
        );
        
        console.log('Cart items found:', cartItems.length);
        
        const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        res.json({
            success: true,
            cart: cartItems,
            total
        });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch cart: ' + error.message });
    }
};

// Remove from Cart
const removeFromCart = async (req, res) => {
    try {
        const { itemId } = req.params;
        const customerId = req.user.id;
        
        await run('DELETE FROM cart WHERE id = ? AND customer_id = ?', [itemId, customerId]);
        
        res.json({
            success: true,
            message: 'Item removed from cart'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to remove from cart' });
    }
};

// Update Cart Quantity
const updateCartQuantity = async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;
        const customerId = req.user.id;
        
        if (quantity <= 0) {
            await run('DELETE FROM cart WHERE id = ? AND customer_id = ?', [itemId, customerId]);
        } else {
            await run('UPDATE cart SET quantity = ? WHERE id = ? AND customer_id = ?', [quantity, itemId, customerId]);
        }
        
        res.json({
            success: true,
            message: 'Cart updated successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to update cart' });
    }
};

// Place Order - FIXED VERSION
const placeOrder = async (req, res) => {
    try {
        const customerId = req.user.id;
        const { paymentMethod, shippingAddress } = req.body;
        
        console.log('=== PLACE ORDER REQUEST ===');
        console.log('Customer ID:', customerId);
        console.log('Payment Method:', paymentMethod);
        console.log('Shipping Address:', shippingAddress);
        
        // Get cart items with full details
        const cartItems = await all(
            `SELECT c.*, p.price, p.farmer_id, p.quantity as stock_quantity, p.crop_name
             FROM cart c
             JOIN products p ON c.product_id = p.id
             WHERE c.customer_id = ?`,
            [customerId]
        );
        
        console.log('Cart items count:', cartItems.length);
        
        if (cartItems.length === 0) {
            return res.status(400).json({ success: false, message: 'Cart is empty. Please add items to cart first.' });
        }
        
        // Check stock availability for each item
        for (const item of cartItems) {
            console.log(`Checking stock for ${item.crop_name}: requested ${item.quantity}, available ${item.stock_quantity}`);
            if (item.quantity > item.stock_quantity) {
                return res.status(400).json({ 
                    success: false, 
                    message: `Insufficient stock for ${item.crop_name}. Available: ${item.stock_quantity} ${item.unit || 'kg'}` 
                });
            }
        }
        
        // Generate unique order number
        const orderNumber = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        console.log('Order Number:', orderNumber);
        
        // Create orders for each cart item
        let ordersPlaced = 0;
        for (const item of cartItems) {
            const totalPrice = item.price * item.quantity;
            
            console.log(`Placing order for product ${item.product_id}: ${item.quantity} x ${item.price} = ${totalPrice}`);
            
            await run(
                `INSERT INTO orders (order_number, customer_id, farmer_id, product_id, quantity, total_price, payment_method, shipping_address, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [orderNumber, customerId, item.farmer_id, item.product_id, item.quantity, totalPrice, paymentMethod, shippingAddress, 'pending']
            );
            
            // Update product quantity
            await run('UPDATE products SET quantity = quantity - ? WHERE id = ?', [item.quantity, item.product_id]);
            ordersPlaced++;
        }
        
        // Clear cart
        await run('DELETE FROM cart WHERE customer_id = ?', [customerId]);
        
        console.log(`✅ Order placed successfully! ${ordersPlaced} items, Order Number: ${orderNumber}`);
        
        res.json({
            success: true,
            message: 'Order placed successfully',
            orderNumber: orderNumber
        });
        
    } catch (error) {
        console.error('❌ Place Order Error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to place order: ' + error.message 
        });
    }
};

// Get Customer Orders
const getMyOrders = async (req, res) => {
    try {
        const customerId = req.user.id;
        
        const orders = await all(
            `SELECT o.*, p.crop_name, p.image, f.name as farmer_name
             FROM orders o
             JOIN products p ON o.product_id = p.id
             JOIN farmers f ON o.farmer_id = f.id
             WHERE o.customer_id = ?
             ORDER BY o.order_date DESC`,
            [customerId]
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

// Get Order Details
const getOrderDetails = async (req, res) => {
    try {
        const { orderId } = req.params;
        const customerId = req.user.id;
        
        const order = await get(
            `SELECT o.*, p.crop_name, p.image, p.description, f.name as farmer_name, f.phone as farmer_phone, f.location as farmer_location
             FROM orders o
             JOIN products p ON o.product_id = p.id
             JOIN farmers f ON o.farmer_id = f.id
             WHERE o.id = ? AND o.customer_id = ?`,
            [orderId, customerId]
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
        res.status(500).json({ success: false, message: 'Failed to fetch order details' });
    }
};

// Get Customer Stats
const getCustomerStats = async (req, res) => {
    try {
        const customerId = req.user.id;
        
        const totalOrders = await get('SELECT COUNT(*) as count FROM orders WHERE customer_id = ?', [customerId]);
        const totalSpent = await get('SELECT SUM(total_price) as total FROM orders WHERE customer_id = ?', [customerId]);
        
        res.json({
            success: true,
            stats: {
                totalOrders: totalOrders.count,
                totalSpent: totalSpent.total || 0
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch stats' });
    }
};

module.exports = {
    addToCart,
    getCart,
    removeFromCart,
    updateCartQuantity,
    placeOrder,
    getMyOrders,
    getOrderDetails,
    getCustomerStats
};