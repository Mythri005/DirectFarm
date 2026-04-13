const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get, run } = require('../database/db');

// Register Farmer
const registerFarmer = async (req, res) => {
    try {
        const { name, email, password, phone, location, farm_name } = req.body;
        
        // Check if farmer exists
        const existing = await get('SELECT * FROM farmers WHERE email = ?', [email]);
        if (existing) {
            return res.status(400).json({ success: false, message: 'Farmer already exists' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Insert farmer
        const result = await run(
            'INSERT INTO farmers (name, email, password, phone, location, farm_name) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, phone, location, farm_name]
        );
        
        // Generate token
        const token = jwt.sign({ id: result.id, type: 'farmer' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
        
        res.status(201).json({
            success: true,
            message: 'Farmer registered successfully',
            token,
            farmer: { id: result.id, name, email }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Register Customer
const registerCustomer = async (req, res) => {
    try {
        const { name, email, password, phone, address } = req.body;
        
        // Check if customer exists
        const existing = await get('SELECT * FROM customers WHERE email = ?', [email]);
        if (existing) {
            return res.status(400).json({ success: false, message: 'Customer already exists' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Insert customer
        const result = await run(
            'INSERT INTO customers (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashedPassword, phone, address]
        );
        
        // Generate token
        const token = jwt.sign({ id: result.id, type: 'customer' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
        
        res.status(201).json({
            success: true,
            message: 'Customer registered successfully',
            token,
            customer: { id: result.id, name, email }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Login Farmer
const loginFarmer = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const farmer = await get('SELECT * FROM farmers WHERE email = ?', [email]);
        if (!farmer) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        
        const isValid = await bcrypt.compare(password, farmer.password);
        if (!isValid) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        
        const token = jwt.sign({ id: farmer.id, type: 'farmer' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
        
        res.json({
            success: true,
            message: 'Login successful',
            token,
            farmer: { id: farmer.id, name: farmer.name, email: farmer.email, location: farmer.location }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Login Customer
const loginCustomer = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const customer = await get('SELECT * FROM customers WHERE email = ?', [email]);
        if (!customer) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        
        const isValid = await bcrypt.compare(password, customer.password);
        if (!isValid) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        
        const token = jwt.sign({ id: customer.id, type: 'customer' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
        
        res.json({
            success: true,
            message: 'Login successful',
            token,
            customer: { id: customer.id, name: customer.name, email: customer.email, address: customer.address }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Logout
const logout = (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
};

module.exports = {
    registerFarmer,
    registerCustomer,
    loginFarmer,
    loginCustomer,
    logout
};