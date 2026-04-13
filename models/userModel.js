const { get, run, all } = require('../database/db');

class UserModel {
    // Farmer methods
    static async createFarmer(userData) {
        const { name, email, password, phone, location, farm_name } = userData;
        return await run(
            'INSERT INTO farmers (name, email, password, phone, location, farm_name) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, password, phone, location, farm_name]
        );
    }
    
    static async findFarmerByEmail(email) {
        return await get('SELECT * FROM farmers WHERE email = ?', [email]);
    }
    
    static async findFarmerById(id) {
        return await get('SELECT id, name, email, phone, location, farm_name, created_at FROM farmers WHERE id = ?', [id]);
    }
    
    // Customer methods
    static async createCustomer(userData) {
        const { name, email, password, phone, address } = userData;
        return await run(
            'INSERT INTO customers (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)',
            [name, email, password, phone, address]
        );
    }
    
    static async findCustomerByEmail(email) {
        return await get('SELECT * FROM customers WHERE email = ?', [email]);
    }
    
    static async findCustomerById(id) {
        return await get('SELECT id, name, email, phone, address, created_at FROM customers WHERE id = ?', [id]);
    }
    
    // Update profile
    static async updateFarmerProfile(id, data) {
        const { name, phone, location, farm_name } = data;
        return await run(
            'UPDATE farmers SET name = ?, phone = ?, location = ?, farm_name = ? WHERE id = ?',
            [name, phone, location, farm_name, id]
        );
    }
    
    static async updateCustomerProfile(id, data) {
        const { name, phone, address } = data;
        return await run(
            'UPDATE customers SET name = ?, phone = ?, address = ? WHERE id = ?',
            [name, phone, address, id]
        );
    }
}

module.exports = UserModel;