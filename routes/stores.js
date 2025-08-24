const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const {
    ratingValidationRules,
    handleValidationErrors,
    sanitizeQueryParams
} = require('../middleware/validation');

const router = express.Router();

// Get All Stores (Public - no authentication required)
router.get('/', sanitizeQueryParams, async (req, res) => {
    try {
        const { search, sortBy = 'name', sortOrder = 'asc' } = req.query;
        
        let query = `
            SELECT s.id, s.name, s.email, s.address, s.created_at,
                   u.name as owner_name,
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
            query += ` AND (s.name LIKE ? OR s.address LIKE ?)`;
            const searchTerm = `%${search}%`;
            queryParams.push(searchTerm, searchTerm);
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

// Get Store Details (Public - no authentication required)
router.get('/:id', async (req, res) => {
    try {
        const storeId = req.params.id;

        const [stores] = await pool.execute(
            `SELECT s.id, s.name, s.email, s.address, s.created_at,
                    u.name as owner_name,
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

// Get Stores with User's Ratings (Authenticated users only)
router.get('/user/ratings', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;

        const [stores] = await pool.execute(
            `SELECT s.id, s.name, s.email, s.address, s.created_at,
                    u.name as owner_name,
                    AVG(r.rating) as average_rating,
                    COUNT(r.id) as total_ratings,
                    ur.rating as user_rating
             FROM stores s
             LEFT JOIN users u ON s.owner_id = u.id
             LEFT JOIN ratings r ON s.id = r.store_id
             LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = ?
             GROUP BY s.id, ur.rating
             ORDER BY s.name`,
            [userId]
        );

        res.json({
            success: true,
            data: stores
        });
    } catch (error) {
        console.error('Get user store ratings error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Submit Rating (Authenticated users only)
router.post('/:id/rate', authenticateToken, requireRole(['normal_user', 'store_owner']), ratingValidationRules, handleValidationErrors, async (req, res) => {
    try {
        const storeId = req.params.id;
        const userId = req.user.id;
        const { rating } = req.body;

        // Check if store exists
        const [stores] = await pool.execute(
            'SELECT id FROM stores WHERE id = ?',
            [storeId]
        );

        if (stores.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Store not found'
            });
        }

        // Check if user is trying to rate their own store
        if (req.user.role === 'store_owner') {
            const [ownedStores] = await pool.execute(
                'SELECT id FROM stores WHERE id = ? AND owner_id = ?',
                [storeId, userId]
            );

            if (ownedStores.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'You cannot rate your own store'
                });
            }
        }

        // Check if user has already rated this store
        const [existingRatings] = await pool.execute(
            'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
            [userId, storeId]
        );

        if (existingRatings.length > 0) {
            // Update existing rating
            await pool.execute(
                'UPDATE ratings SET rating = ? WHERE user_id = ? AND store_id = ?',
                [rating, userId, storeId]
            );

            res.json({
                success: true,
                message: 'Rating updated successfully'
            });
        } else {
            // Create new rating
            await pool.execute(
                'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
                [userId, storeId, rating]
            );

            res.status(201).json({
                success: true,
                message: 'Rating submitted successfully'
            });
        }
    } catch (error) {
        console.error('Submit rating error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get User's Rating for a Specific Store
router.get('/:id/user-rating', authenticateToken, requireRole(['normal_user', 'store_owner']), async (req, res) => {
    try {
        const storeId = req.params.id;
        const userId = req.user.id;

        const [ratings] = await pool.execute(
            'SELECT rating FROM ratings WHERE user_id = ? AND store_id = ?',
            [userId, storeId]
        );

        res.json({
            success: true,
            data: {
                rating: ratings.length > 0 ? ratings[0].rating : null
            }
        });
    } catch (error) {
        console.error('Get user rating error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Remove User's Rating
router.delete('/:id/rate', authenticateToken, requireRole(['normal_user', 'store_owner']), async (req, res) => {
    try {
        const storeId = req.params.id;
        const userId = req.user.id;

        // Check if rating exists
        const [ratings] = await pool.execute(
            'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
            [userId, storeId]
        );

        if (ratings.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Rating not found'
            });
        }

        // Delete rating
        await pool.execute(
            'DELETE FROM ratings WHERE user_id = ? AND store_id = ?',
            [userId, storeId]
        );

        res.json({
            success: true,
            message: 'Rating removed successfully'
        });
    } catch (error) {
        console.error('Remove rating error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

module.exports = router;
