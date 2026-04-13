// Check authentication
if (!checkAuth() || localStorage.getItem('userType') !== 'customer') {
    window.location.href = 'customer-login.html';
}

// Set user name
const userNameSpan = document.getElementById('userName');
if (userNameSpan) {
    userNameSpan.innerText = localStorage.getItem('userName') || 'Customer';
}

// Load products
async function loadProducts() {
    try {
        console.log('Loading products...');
        const result = await apiRequest('/api/products', 'GET');
        console.log('Products loaded:', result);
        if (result.success && result.products) {
            displayProducts(result.products);
        }
    } catch (error) {
        console.error('Error loading products:', error);
        const container = document.getElementById('productsGrid');
        if (container) {
            container.innerHTML = '<p style="text-align: center; color: red;">Error loading products. Please refresh the page.</p>';
        }
    }
}

function displayProducts(products) {
    const container = document.getElementById('productsGrid');
    if (!container) return;
    
    if (products.length === 0) {
        container.innerHTML = '<p style="text-align: center;">No products available at the moment.</p>';
        return;
    }
    
    container.innerHTML = products.map(product => `
        <div class="product-card">
            ${product.image ? `<img src="${product.image}" class="product-image" alt="${product.crop_name}">` : '<div class="product-image" style="background: #e0e0e0; display: flex; align-items: center; justify-content: center;">📷 No Image</div>'}
            <div class="product-info">
                <h3 class="product-title">${product.crop_name}</h3>
                <p class="product-price">₹${product.price} / ${product.unit || 'kg'}</p>
                <p class="product-farmer">👨‍🌾 ${product.farmer_name}</p>
                <p>📍 ${product.location}</p>
                <p>📦 ${product.quantity} ${product.unit || 'kg'} available</p>
                <div style="display: flex; gap: 10px; margin-top: 10px;">
                    <input type="number" id="qty-${product.id}" value="1" min="1" max="${product.quantity}" style="width: 70px; padding: 5px;">
                    <button onclick="addToCart(${product.id})" class="btn-add-cart">Add to Cart</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function addToCart(productId) {
    const quantityInput = document.getElementById(`qty-${productId}`);
    if (!quantityInput) return;
    
    const quantity = quantityInput.value;
    
    try {
        const result = await apiRequest('/api/customer/add-to-cart', 'POST', {
            productId: productId,
            quantity: parseFloat(quantity)
        });
        
        if (result.success) {
            alert('✅ Added to cart successfully!');
            updateCartCount();
        } else {
            alert('❌ Failed to add to cart: ' + (result.message || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        alert('❌ Failed to add to cart');
    }
}

async function updateCartCount() {
    try {
        const result = await apiRequest('/api/customer/cart', 'GET');
        if (result.success && result.cart) {
            const cartCount = document.getElementById('cartCount');
            if (cartCount) {
                cartCount.innerText = result.cart.length;
            }
        }
    } catch (error) {
        console.error('Error fetching cart:', error);
    }
}

// Filter products - FIXED VERSION
window.filterProducts = async function() {
    console.log('Filter function called');
    
    const category = document.getElementById('categoryFilter')?.value || 'all';
    const minPrice = document.getElementById('minPrice')?.value;
    const maxPrice = document.getElementById('maxPrice')?.value;
    const search = document.getElementById('searchInput')?.value;
    
    const filters = {
        category: category,
        minPrice: minPrice ? parseFloat(minPrice) : null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null,
        search: search || null
    };
    
    console.log('Filters applied:', filters);
    
    try {
        const result = await apiRequest('/api/products/filter', 'POST', filters);
        console.log('Filter result:', result);
        if (result.success) {
            displayProducts(result.products);
        } else {
            console.error('Filter failed:', result.message);
        }
    } catch (error) {
        console.error('Error filtering products:', error);
        alert('Error applying filters. Please try again.');
    }
}

// Search products - calls filter
window.searchProducts = function() {
    console.log('Search called');
    filterProducts();
}

// Load customer orders
async function loadOrders() {
    try {
        const result = await apiRequest('/api/customer/my-orders', 'GET');
        if (result.success && result.orders) {
            displayOrders(result.orders);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

function displayOrders(orders) {
    const container = document.getElementById('ordersList');
    if (!container) return;
    
    if (orders.length === 0) {
        container.innerHTML = '<p>You haven\'t placed any orders yet.</p>';
        return;
    }
    
    container.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <strong>Order #${order.order_number}</strong>
                <span class="status-${order.status}">${order.status.toUpperCase()}</span>
            </div>
            <div class="order-details">
                <p>Product: ${order.crop_name}</p>
                <p>Farmer: ${order.farmer_name}</p>
                <p>Quantity: ${order.quantity} kg</p>
                <p>Total: ₹${order.total_price}</p>
                <p>Date: ${new Date(order.order_date).toLocaleString()}</p>
                <p>Tracking ID: ${order.order_number}</p>
            </div>
            <div class="order-actions">
                <a href="order-tracking.html?order=${order.order_number}" class="btn btn-secondary">Track Order</a>
            </div>
        </div>
    `).join('');
}

// Make functions global
window.addToCart = addToCart;
window.logout = logout;

// Initial load
if (document.getElementById('productsGrid')) {
    // Wait for DOM to be fully loaded
    document.addEventListener('DOMContentLoaded', function() {
        loadProducts();
        updateCartCount();
    });
}

if (document.getElementById('ordersList')) {
    loadOrders();
}