const API_BASE_URL = 'http://localhost:5000';

async function apiRequest(endpoint, method = 'GET', data = null, isFormData = false) {
    const url = API_BASE_URL + endpoint;
    const token = localStorage.getItem('token');
    
    const options = {
        method: method,
        headers: {}
    };
    
    if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
    }
    
    if (data) {
        if (isFormData) {
            options.body = data;
        } else {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(data);
        }
    }
    
    try {
        const response = await fetch(url, options);
        
        // Check if response is JSON
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const result = await response.json();
            
            if (!response.ok) {
                if (response.status === 401) {
                    localStorage.clear();
                    window.location.href = '/';
                }
                throw new Error(result.message || 'Request failed');
            }
            
            return result;
        } else {
            // If not JSON, something went wrong
            const text = await response.text();
            throw new Error('Server returned HTML instead of JSON. Check if server is running.');
        }
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

function logout() {
    localStorage.clear();
    window.location.href = '/';
}

function checkAuth() {
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    
    if (!token) {
        window.location.href = '/';
        return false;
    }
    return true;
}