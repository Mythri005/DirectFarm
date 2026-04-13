const { get, run, all } = require('../database/db');

class ProductModel {
    static async createProduct(productData) {
        const { farmer_id, crop_name, category, price, quantity, unit, image, description, location } = productData;
        return await run(
            `INSERT INTO products (farmer_id, crop_name, category, price, quantity, unit, image, description, location) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [farmer_id, crop_name, category, price, quantity, unit, image, description, location]
        );
    }
    
    static async getProductById(id) {
        return await get(
            `SELECT p.*, f.name as farmer_name, f.location as farmer_location
             FROM products p
             JOIN farmers f ON p.farmer_id = f.id
             WHERE p.id = ?`,
            [id]
        );
    }
    
    static async getProductsByFarmer(farmerId) {
        return await all('SELECT * FROM products WHERE farmer_id = ? ORDER BY created_at DESC', [farmerId]);
    }
    
    static async getAllProducts() {
        return await all(
            `SELECT p.*, f.name as farmer_name, f.location as farmer_location
             FROM products p
             JOIN farmers f ON p.farmer_id = f.id
             WHERE p.status = 'available' AND p.quantity > 0
             ORDER BY p.created_at DESC`
        );
    }
    
    static async updateProduct(id, productData) {
        const { crop_name, category, price, quantity, unit, description, location } = productData;
        return await run(
            `UPDATE products 
             SET crop_name = ?, category = ?, price = ?, quantity = ?, unit = ?, description = ?, location = ?
             WHERE id = ?`,
            [crop_name, category, price, quantity, unit, description, location, id]
        );
    }
    
    static async deleteProduct(id) {
        return await run('DELETE FROM products WHERE id = ?', [id]);
    }
    
    static async updateStock(productId, quantity) {
        return await run('UPDATE products SET quantity = quantity - ? WHERE id = ?', [quantity, productId]);
    }
    
    static async filterProducts(filters) {
        let query = `
            SELECT p.*, f.name as farmer_name, f.location as farmer_location
            FROM products p
            JOIN farmers f ON p.farmer_id = f.id
            WHERE p.status = 'available' AND p.quantity > 0
        `;
        let params = [];
        
        if (filters.category && filters.category !== 'all') {
            query += ' AND p.category = ?';
            params.push(filters.category);
        }
        if (filters.minPrice) {
            query += ' AND p.price >= ?';
            params.push(filters.minPrice);
        }
        if (filters.maxPrice) {
            query += ' AND p.price <= ?';
            params.push(filters.maxPrice);
        }
        if (filters.location) {
            query += ' AND p.location LIKE ?';
            params.push(`%${filters.location}%`);
        }
        if (filters.search) {
            query += ' AND p.crop_name LIKE ?';
            params.push(`%${filters.search}%`);
        }
        
        query += ' ORDER BY p.created_at DESC';
        
        return await all(query, params);
    }
}

module.exports = ProductModel;