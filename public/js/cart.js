// Checkout form handler - UPDATED with better error handling
if (document.getElementById('checkoutForm')) {
    // Load user data if available
    const userName = localStorage.getItem('userName');
    if (userName) {
        const fullNameInput = document.getElementById('fullName');
        if (fullNameInput) fullNameInput.value = userName;
    }
    
    // Also load email if available
    const userEmail = localStorage.getItem('userEmail');
    if (userEmail) {
        const emailInput = document.getElementById('email');
        if (emailInput) emailInput.value = userEmail;
    }
    
    // First check if cart has items
    async function verifyCartHasItems() {
        try {
            const result = await apiRequest('/api/customer/cart', 'GET');
            if (result.success && result.cart && result.cart.length > 0) {
                return true;
            } else {
                alert('Your cart is empty. Please add items before checkout.');
                window.location.href = 'products.html';
                return false;
            }
        } catch (error) {
            console.error('Error checking cart:', error);
            alert('Unable to verify cart. Please try again.');
            return false;
        }
    }
    
    document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Verify cart has items before proceeding
        const hasItems = await verifyCartHasItems();
        if (!hasItems) return;
        
        const address = document.getElementById('address').value;
        if (!address || address.trim() === '') {
            alert('Please enter your delivery address');
            return;
        }
        
        const orderData = {
            paymentMethod: document.getElementById('paymentMethod').value,
            shippingAddress: address
        };
        
        // Disable button to prevent double submission
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerText;
        submitBtn.innerText = '⏳ Placing Order...';
        submitBtn.disabled = true;
        
        try {
            console.log('Placing order with data:', orderData);
            const result = await apiRequest('/api/customer/place-order', 'POST', orderData);
            console.log('Order result:', result);
            
            if (result.success) {
                alert(`✅ Order placed successfully!\n\nOrder Number: ${result.orderNumber}\n\nYou can track your order using this number.`);
                window.location.href = `order-tracking.html?order=${result.orderNumber}`;
            } else {
                alert('❌ Failed to place order: ' + (result.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error placing order:', error);
            alert('❌ Failed to place order. Please check console for details.\n\nError: ' + (error.message || 'Unknown error'));
        } finally {
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        }
    });
    
    // Load order summary
    loadOrderSummary();
}