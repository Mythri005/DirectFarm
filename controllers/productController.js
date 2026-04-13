const { all, get } = require('../database/db');

// Get All Products
const getAllProducts = async (req, res) => {
    try {
        const products = await all(
            `SELECT p.*, f.name as farmer_name, f.location as farmer_location
             FROM products p
             JOIN farmers f ON p.farmer_id = f.id
             WHERE p.status = 'available' AND p.quantity > 0
             ORDER BY p.created_at DESC`
        );
        
        res.json({
            success: true,
            products: products || []
        });
    } catch (error) {
        console.error('Get all products error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch products', products: [] });
    }
};

// Get Product By ID
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const product = await get(
            `SELECT p.*, f.name as farmer_name, f.location as farmer_location, f.phone as farmer_phone
             FROM products p
             JOIN farmers f ON p.farmer_id = f.id
             WHERE p.id = ?`,
            [id]
        );
        
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        
        res.json({
            success: true,
            product
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch product' });
    }
};

// Filter Products - UPDATED with better query building
const filterProducts = async (req, res) => {
    try {
        const { category, minPrice, maxPrice, location, search } = req.body;
        
        let query = `
            SELECT p.*, f.name as farmer_name, f.location as farmer_location
            FROM products p
            JOIN farmers f ON p.farmer_id = f.id
            WHERE p.status = 'available' AND p.quantity > 0
        `;
        let params = [];
        
        if (category && category !== 'all' && category !== '') {
            query += ' AND p.category = ?';
            params.push(category);
        }
        
        if (minPrice && !isNaN(parseFloat(minPrice))) {
            query += ' AND p.price >= ?';
            params.push(parseFloat(minPrice));
        }
        
        if (maxPrice && !isNaN(parseFloat(maxPrice))) {
            query += ' AND p.price <= ?';
            params.push(parseFloat(maxPrice));
        }
        
        if (location && location.trim() !== '') {
            query += ' AND p.location LIKE ?';
            params.push(`%${location}%`);
        }
        
        if (search && search.trim() !== '') {
            query += ' AND (p.crop_name LIKE ? OR p.description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        
        query += ' ORDER BY p.created_at DESC';
        
        console.log('Filter query:', query);
        console.log('Filter params:', params);
        
        const products = await all(query, params);
        
        res.json({
            success: true,
            products: products || [],
            count: products ? products.length : 0
        });
    } catch (error) {
        console.error('Filter products error:', error);
        res.status(500).json({ success: false, message: 'Failed to filter products', products: [] });
    }
};

// Search Products
const searchProducts = async (req, res) => {
    try {
        const { keyword } = req.params;
        
        const products = await all(
            `SELECT p.*, f.name as farmer_name, f.location as farmer_location
             FROM products p
             JOIN farmers f ON p.farmer_id = f.id
             WHERE p.status = 'available' 
             AND (p.crop_name LIKE ? OR p.description LIKE ? OR f.location LIKE ?)
             ORDER BY p.created_at DESC`,
            [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`]
        );
        
        res.json({
            success: true,
            products: products || []
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to search products' });
    }
};

// Get Products By Category
const getProductsByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        
        const products = await all(
            `SELECT p.*, f.name as farmer_name, f.location as farmer_location
             FROM products p
             JOIN farmers f ON p.farmer_id = f.id
             WHERE p.category = ? AND p.status = 'available' AND p.quantity > 0
             ORDER BY p.created_at DESC`,
            [category]
        );
        
        res.json({
            success: true,
            products: products || []
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch products' });
    }
};

// Get Featured Products
const getFeaturedProducts = async (req, res) => {
    try {
        const products = await all(
            `SELECT p.*, f.name as farmer_name, f.location as farmer_location
             FROM products p
             JOIN farmers f ON p.farmer_id = f.id
             WHERE p.status = 'available' AND p.quantity > 0
             ORDER BY p.created_at DESC
             LIMIT 8`
        );
        
        res.json({
            success: true,
            products: products || []
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch featured products' });
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    filterProducts,
    searchProducts,
    getProductsByCategory,
    getFeaturedProducts
};