// Check authentication
if (!checkAuth() || localStorage.getItem('userType') !== 'farmer') {
    window.location.href = 'farmer-login.html';
}

// Set user name
document.getElementById('userName').innerText = localStorage.getItem('userName') || 'Farmer';

// Load dashboard data
async function loadDashboard() {
    try {
        const stats = await apiRequest('/api/farmer/dashboard-stats', 'GET');
        if (stats.success) {
            document.getElementById('totalProducts').innerText = stats.stats.totalProducts;
            document.getElementById('totalOrders').innerText = stats.stats.totalOrders;
            document.getElementById('pendingOrders').innerText = stats.stats.pendingOrders;
            document.getElementById('totalRevenue').innerText = `₹${stats.stats.totalRevenue}`;
        }
        
        await loadProducts();
        await loadOrders();
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Load farmer's products
async function loadProducts() {
    try {
        const result = await apiRequest('/api/farmer/my-products', 'GET');
        if (result.success && result.products) {
            displayProducts(result.products);
        }
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

function displayProducts(products) {
    const container = document.getElementById('productsList');
    if (!container) return;
    
    if (products.length === 0) {
        container.innerHTML = '<p>No products added yet. Click "Add Product" to get started.</p>';
        return;
    }
    
    container.innerHTML = products.map(product => {
        // Fix: Use unit or default to 'kg'
        const unit = product.unit || 'kg';
        return `
        <div class="product-card">
            ${product.image ? `<img src="${product.image}" class="product-image" alt="${product.crop_name}">` : '<div class="product-image" style="background: #e0e0e0; display: flex; align-items: center; justify-content: center;">📷 No Image</div>'}
            <div class="product-info">
                <h3 class="product-title">${product.crop_name}</h3>
                <p class="product-price">₹${product.price} / ${unit}</p>
                <p>Quantity: ${product.quantity} ${unit}</p>
                <p>Location: ${product.location}</p>
                <p>Status: ${product.status}</p>
                <button onclick="deleteProduct(${product.id})" class="btn-logout" style="margin-top: 10px;">Delete</button>
            </div>
        </div>
    `}).join('');
}

// Load orders for farmer
async function loadOrders() {
    try {
        const result = await apiRequest('/api/farmer/my-orders', 'GET');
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
        container.innerHTML = '<p>No orders received yet.</p>';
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
                <p>Customer: ${order.customer_name}</p>
                <p>Phone: ${order.customer_phone}</p>
                <p>Quantity: ${order.quantity} kg</p>
                <p>Total: ₹${order.total_price}</p>
                <p>Date: ${new Date(order.order_date).toLocaleString()}</p>
            </div>
            <div class="order-actions">
                <select id="status-${order.id}" onchange="updateOrderStatus(${order.id}, this.value)">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                    <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                    <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                </select>
            </div>
        </div>
    `).join('');
}

async function updateOrderStatus(orderId, status) {
    try {
        const result = await apiRequest(`/api/farmer/order/${orderId}/status`, 'PUT', { status });
        if (result.success) {
            alert('Order status updated successfully');
            loadOrders();
        }
    } catch (error) {
        alert('Failed to update status');
    }
}

async function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            const result = await apiRequest(`/api/farmer/product/${productId}`, 'DELETE');
            if (result.success) {
                alert('Product deleted successfully');
                loadProducts();
                loadDashboard();
            }
        } catch (error) {
            alert('Failed to delete product');
        }
    }
}

// Add product form handler - FIXED: Added unit field
if (document.getElementById('productForm')) {
    document.getElementById('productForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData();
        formData.append('crop_name', document.getElementById('crop_name').value);
        formData.append('category', document.getElementById('category').value);
        formData.append('price', document.getElementById('price').value);
        formData.append('quantity', document.getElementById('quantity').value);
        formData.append('unit', document.getElementById('unit').value);  // ← FIXED: Added unit
        formData.append('location', document.getElementById('location').value);
        formData.append('description', document.getElementById('description').value);
        
        const imageFile = document.getElementById('image').files[0];
        if (imageFile) {
            formData.append('image', imageFile);
        }
        
        try {
            const result = await apiRequest('/api/farmer/add-product', 'POST', formData, true);
            if (result.success) {
                alert('Product added successfully!');
                showSection('my-products');
                loadProducts();
                loadDashboard();
                e.target.reset();
            }
        } catch (error) {
            alert('Failed to add product');
        }
    });
}

// Section switching
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    document.querySelectorAll('.sidebar a').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
}

// Initial load
if (document.getElementById('overview')) {
    loadDashboard();
}