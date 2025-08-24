const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const {
    userValidationRules,
    storeValidationRules,
    searchValidationRules,
    handleValidationErrors,
    sanitizeQueryParams
} = require('../middleware/validation');

const router = express.Router();

// Apply authentication and admin role requirement to all routes
router.use(authenticateToken, requireRole('system_admin'));

// Dashboard Statistics
router.get('/dashboard', async (req, res) => {
    try {
        // Get total users count
        const [userCount] = await pool.execute('SELECT COUNT(*) as count FROM users');
        
        // Get total stores count
        const [storeCount] = await pool.execute('SELECT COUNT(*) as count FROM stores');
        
        // Get total ratings count
        const [ratingCount] = await pool.execute('SELECT COUNT(*) as count FROM ratings');

        res.json({
            success: true,
            data: {
                totalUsers: userCount[0].count,
                totalStores: storeCount[0].count,
                totalRatings: ratingCount[0].count
            }
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Add New User
router.post('/users', userValidationRules, handleValidationErrors, async (req, res) => {
    try {
        const { name, email, password, address, role } = req.body;

        // Check if user already exists
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const [result] = await pool.execute(
            'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashedPassword, address, role || 'normal_user']
        );

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: {
                id: result.insertId,
                name,
                email,
                address,
                role: role || 'normal_user'
            }
        });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get All Users with Filters and Sorting
router.get('/users', sanitizeQueryParams, async (req, res) => {
    try {
        const { search, filters, sortBy = 'name', sortOrder = 'asc' } = req.query;
        
        let query = `
            SELECT id, name, email, address, role, created_at,
                   CASE 
                       WHEN role = 'store_owner' THEN (
                           SELECT AVG(r.rating) 
                           FROM stores s 
                           JOIN ratings r ON s.id = r.store_id 
                           WHERE s.owner_id = users.id
                       )
                       ELSE NULL 
                   END as rating
            FROM users
            WHERE 1=1
        `;
        
        const queryParams = [];

        // Apply search
        if (search) {
            query += ` AND (name LIKE ? OR email LIKE ? OR address LIKE ?)`;
            const searchTerm = `%${search}%`;
            queryParams.push(searchTerm, searchTerm, searchTerm);
        }

        // Apply filters
        if (filters) {
            if (filters.name) {
                query += ` AND name LIKE ?`;
                queryParams.push(`%${filters.name}%`);
            }
            if (filters.email) {
                query += ` AND email LIKE ?`;
                queryParams.push(`%${filters.email}%`);
            }
            if (filters.address) {
                query += ` AND address LIKE ?`;
                queryParams.push(`%${filters.address}%`);
            }
            if (filters.role) {
                query += ` AND role = ?`;
                queryParams.push(filters.role);
            }
        }

        // Apply sorting
        query += ` ORDER BY ${sortBy} ${sortOrder.toUpperCase()}`;

        const [users] = await pool.execute(query, queryParams);

        res.json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get User Details
router.get('/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;

        const [users] = await pool.execute(
            `SELECT id, name, email, address, role, created_at,
                    CASE 
                        WHEN role = 'store_owner' THEN (
                            SELECT AVG(r.rating) 
                            FROM stores s 
                            JOIN ratings r ON s.id = r.store_id 
                            WHERE s.owner_id = users.id
                        )
                        ELSE NULL 
                    END as rating
             FROM users WHERE id = ?`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: users[0]
        });
    } catch (error) {
        console.error('Get user details error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Update User
router.put('/users/:id', userValidationRules, handleValidationErrors, async (req, res) => {
    try {
        const userId = req.params.id;
        const { name, email, address, role } = req.body;

        // Check if user exists
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE id = ?',
            [userId]
        );

        if (existingUsers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if email is already taken by another user
        const [emailCheck] = await pool.execute(
            'SELECT id FROM users WHERE email = ? AND id != ?',
            [email, userId]
        );

        if (emailCheck.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Email is already taken by another user'
            });
        }

        // Update user
        await pool.execute(
            'UPDATE users SET name = ?, email = ?, address = ?, role = ? WHERE id = ?',
            [name, email, address, role, userId]
        );

        res.json({
            success: true,
            message: 'User updated successfully'
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Delete User
router.delete('/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;

        // Check if user exists
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE id = ?',
            [userId]
        );

        if (existingUsers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Delete user (cascade will handle related records)
        await pool.execute('DELETE FROM users WHERE id = ?', [userId]);

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Add New Store
router.post('/stores', storeValidationRules, handleValidationErrors, async (req, res) => {
    try {
        const { name, email, address, owner_id } = req.body;

        // Check if store already exists
        const [existingStores] = await pool.execute(
            'SELECT id FROM stores WHERE email = ?',
            [email]
        );

        if (existingStores.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Store with this email already exists'
            });
        }

        // Check if owner exists and is a store owner
        const [owners] = await pool.execute(
            'SELECT id, role FROM users WHERE id = ?',
            [owner_id]
        );

        if (owners.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Owner not found'
            });
        }

        if (owners[0].role !== 'store_owner') {
            return res.status(400).json({
                success: false,
                message: 'Owner must have store_owner role'
            });
        }

        // Create store
        const [result] = await pool.execute(
            'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
            [name, email, address, owner_id]
        );

        res.status(201).json({
            success: true,
            message: 'Store created successfully',
            data: {
                id: result.insertId,
                name,
                email,
                address,
                owner_id
            }
        });
    } catch (error) {
        console.error('Create store error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get All Stores with Filters and Sorting
router.get('/stores', sanitizeQueryParams, async (req, res) => {
    try {
        const { search, filters, sortBy = 'name', sortOrder = 'asc' } = req.query;
        
        let query = `
            SELECT s.id, s.name, s.email, s.address, s.created_at,
                   u.name as owner_name, u.email as owner_email,
                   AVG(r.rating) as average_rating,
                   COUNT(r.id) as total_ratings
            FROM stores s
            LEFT JOIN users u ON s.owner_id = u.id
            LEFT JOIN ratings r ON s.id = r.store_id
            WHERE 1=1
        `;
        
        const queryParams = [];

        // Apply search
        if (search) {
            query += ` AND (s.name LIKE ? OR s.email LIKE ? OR s.address LIKE ?)`;
            const searchTerm = `%${search}%`;
            queryParams.push(searchTerm, searchTerm, searchTerm);
        }

        // Apply filters
        if (filters) {
            if (filters.name) {
                query += ` AND s.name LIKE ?`;
                queryParams.push(`%${filters.name}%`);
            }
            if (filters.email) {
                query += ` AND s.email LIKE ?`;
                queryParams.push(`%${filters.email}%`);
            }
            if (filters.address) {
                query += ` AND s.address LIKE ?`;
                queryParams.push(`%${filters.address}%`);
            }
        }

        query += ` GROUP BY s.id`;

        // Apply sorting
        query += ` ORDER BY ${sortBy} ${sortOrder.toUpperCase()}`;

        const [stores] = await pool.execute(query, queryParams);

        res.json({
            success: true,
            data: stores
        });
    } catch (error) {
        console.error('Get stores error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get Store Details
router.get('/stores/:id', async (req, res) => {
    try {
        const storeId = req.params.id;

        const [stores] = await pool.execute(
            `SELECT s.id, s.name, s.email, s.address, s.created_at,
                    u.name as owner_name, u.email as owner_email,
                    AVG(r.rating) as average_rating,
                    COUNT(r.id) as total_ratings
             FROM stores s
             LEFT JOIN users u ON s.owner_id = u.id
             LEFT JOIN ratings r ON s.id = r.store_id
             WHERE s.id = ?
             GROUP BY s.id`,
            [storeId]
        );

        if (stores.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Store not found'
            });
        }

        res.json({
            success: true,
            data: stores[0]
        });
    } catch (error) {
        console.error('Get store details error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Update Store
router.put('/stores/:id', storeValidationRules, handleValidationErrors, async (req, res) => {
    try {
        const storeId = req.params.id;
        const { name, email, address, owner_id } = req.body;

        // Check if store exists
        const [existingStores] = await pool.execute(
            'SELECT id FROM stores WHERE id = ?',
            [storeId]
        );

        if (existingStores.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Store not found'
            });
        }

        // Check if email is already taken by another store
        const [emailCheck] = await pool.execute(
            'SELECT id FROM stores WHERE email = ? AND id != ?',
            [email, storeId]
        );

        if (emailCheck.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Email is already taken by another store'
            });
        }

        // Update store
        await pool.execute(
            'UPDATE stores SET name = ?, email = ?, address = ?, owner_id = ? WHERE id = ?',
            [name, email, address, owner_id, storeId]
        );

        res.json({
            success: true,
            message: 'Store updated successfully'
        });
    } catch (error) {
        console.error('Update store error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Delete Store
router.delete('/stores/:id', async (req, res) => {
    try {
        const storeId = req.params.id;

        // Check if store exists
        const [existingStores] = await pool.execute(
            'SELECT id FROM stores WHERE id = ?',
            [storeId]
        );

        if (existingStores.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Store not found'
            });
        }

        // Delete store (cascade will handle related records)
        await pool.execute('DELETE FROM stores WHERE id = ?', [storeId]);

        res.json({
            success: true,
            message: 'Store deleted successfully'
        });
    } catch (error) {
        console.error('Delete store error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

module.exports = router;
