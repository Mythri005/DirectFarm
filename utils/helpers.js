const fs = require('fs-extra');
const path = require('path');

// Format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(amount);
};

// Format date
const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// Generate unique ID
const generateUniqueId = (prefix = '') => {
    return prefix + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
};

// Validate email
const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

// Validate phone (Indian)
const validatePhone = (phone) => {
    const re = /^[6-9]\d{9}$/;
    return re.test(phone);
};

// Log to file
const logToFile = async (message, type = 'info') => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${type.toUpperCase()}] ${message}\n`;
    
    try {
        await fs.appendFile(path.join(__dirname, '../logs/app.log'), logMessage);
    } catch (error) {
        console.error('Failed to write log:', error);
    }
};

// Sanitize input
const sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;
    return input.trim().replace(/[<>]/g, '');
};

// Calculate delivery date
const calculateDeliveryDate = (days = 3) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
};

module.exports = {
    formatCurrency,
    formatDate,
    generateUniqueId,
    validateEmail,
    validatePhone,
    logToFile,
    sanitizeInput,
    calculateDeliveryDate
};