const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken, requireRole, requireStoreOwnership } = require('../middleware/auth');

const router = express.Router();

// Apply authentication and store owner role requirement to all routes
router.use(authenticateToken, requireRole('store_owner'));

// Get Store Owner Dashboard
router.get('/dashboard', async (req, res) => {
    try {
        const userId = req.user.id;

        // Get store owner's stores with statistics
        const [stores] = await pool.execute(
            `SELECT s.id, s.name, s.email, s.address, s.created_at,
                    AVG(r.rating) as average_rating,
                    COUNT(r.id) as total_ratings,
                    COUNT(DISTINCT r.user_id) as unique_raters
             FROM stores s
             LEFT JOIN ratings r ON s.id = r.store_id
             WHERE s.owner_id = ?
             GROUP BY s.id
             ORDER BY s.name`,
            [userId]
        );

        // Get overall statistics
        const [overallStats] = await pool.execute(
            `SELECT 
                    COUNT(DISTINCT s.id) as total_stores,
                    AVG(r.rating) as overall_average_rating,
                    COUNT(r.id) as total_ratings,
                    COUNT(DISTINCT r.user_id) as total_unique_raters
             FROM stores s
             LEFT JOIN ratings r ON s.id = r.store_id
             WHERE s.owner_id = ?`,
            [userId]
        );

        res.json({
            success: true,
            data: {
                stores,
                overallStats: overallStats[0]
            }
        });
    } catch (error) {
        console.error('Store owner dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get Store Details with Ratings
router.get('/stores/:storeId', requireStoreOwnership, async (req, res) => {
    try {
        const storeId = req.params.storeId;

        // Get store details
        const [stores] = await pool.execute(
            `SELECT s.id, s.name, s.email, s.address, s.created_at,
                    AVG(r.rating) as average_rating,
                    COUNT(r.id) as total_ratings
             FROM stores s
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

        // Get all ratings for this store with user details
        const [ratings] = await pool.execute(
            `SELECT r.id, r.rating, r.created_at, r.updated_at,
                    u.id as user_id, u.name as user_name, u.email as user_email
             FROM ratings r
             JOIN users u ON r.user_id = u.id
             WHERE r.store_id = ?
             ORDER BY r.created_at DESC`,
            [storeId]
        );

        // Get rating distribution
        const [ratingDistribution] = await pool.execute(
            `SELECT rating, COUNT(*) as count
             FROM ratings
             WHERE store_id = ?
             GROUP BY rating
             ORDER BY rating`,
            [storeId]
        );

        res.json({
            success: true,
            data: {
                store: stores[0],
                ratings,
                ratingDistribution
            }
        });
    } catch (error) {
        console.error('Get store details error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get Users Who Rated Store
router.get('/stores/:storeId/raters', requireStoreOwnership, async (req, res) => {
    try {
        const storeId = req.params.storeId;
        const { sortBy = 'created_at', sortOrder = 'desc' } = req.query;

        let query = `
            SELECT u.id, u.name, u.email, u.address, u.role,
                   r.rating, r.created_at, r.updated_at
            FROM ratings r
            JOIN users u ON r.user_id = u.id
            WHERE r.store_id = ?
        `;

        const queryParams = [storeId];

        // Apply sorting
        query += ` ORDER BY ${sortBy} ${sortOrder.toUpperCase()}`;

        const [raters] = await pool.execute(query, queryParams);

        res.json({
            success: true,
            data: raters
        });
    } catch (error) {
        console.error('Get store raters error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get Store Rating Analytics
router.get('/stores/:storeId/analytics', requireStoreOwnership, async (req, res) => {
    try {
        const storeId = req.params.storeId;

        // Get rating statistics
        const [ratingStats] = await pool.execute(
            `SELECT 
                    AVG(rating) as average_rating,
                    COUNT(*) as total_ratings,
                    MIN(rating) as min_rating,
                    MAX(rating) as max_rating,
                    STDDEV(rating) as rating_stddev
             FROM ratings
             WHERE store_id = ?`,
            [storeId]
        );

        // Get rating distribution
        const [ratingDistribution] = await pool.execute(
            `SELECT rating, COUNT(*) as count
             FROM ratings
             WHERE store_id = ?
             GROUP BY rating
             ORDER BY rating`,
            [storeId]
        );

        // Get monthly rating trends
        const [monthlyTrends] = await pool.execute(
            `SELECT 
                    DATE_FORMAT(created_at, '%Y-%m') as month,
                    AVG(rating) as average_rating,
                    COUNT(*) as total_ratings
             FROM ratings
             WHERE store_id = ?
             GROUP BY DATE_FORMAT(created_at, '%Y-%m')
             ORDER BY month DESC
             LIMIT 12`,
            [storeId]
        );

        // Get recent ratings
        const [recentRatings] = await pool.execute(
            `SELECT r.rating, r.created_at, u.name as user_name
             FROM ratings r
             JOIN users u ON r.user_id = u.id
             WHERE r.store_id = ?
             ORDER BY r.created_at DESC
             LIMIT 10`,
            [storeId]
        );

        res.json({
            success: true,
            data: {
                ratingStats: ratingStats[0],
                ratingDistribution,
                monthlyTrends,
                recentRatings
            }
        });
    } catch (error) {
        console.error('Get store analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get All Stores Owned by User
router.get('/my-stores', async (req, res) => {
    try {
        const userId = req.user.id;

        const [stores] = await pool.execute(
            `SELECT s.id, s.name, s.email, s.address, s.created_at,
                    AVG(r.rating) as average_rating,
                    COUNT(r.id) as total_ratings,
                    COUNT(DISTINCT r.user_id) as unique_raters
             FROM stores s
             LEFT JOIN ratings r ON s.id = r.store_id
             WHERE s.owner_id = ?
             GROUP BY s.id
             ORDER BY s.name`,
            [userId]
        );

        res.json({
            success: true,
            data: stores
        });
    } catch (error) {
        console.error('Get my stores error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Export Store Data (CSV format)
router.get('/stores/:storeId/export', requireStoreOwnership, async (req, res) => {
    try {
        const storeId = req.params.storeId;

        // Get store details
        const [stores] = await pool.execute(
            'SELECT name FROM stores WHERE id = ?',
            [storeId]
        );

        if (stores.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Store not found'
            });
        }

        // Get all ratings with user details
        const [ratings] = await pool.execute(
            `SELECT u.name, u.email, r.rating, r.created_at
             FROM ratings r
             JOIN users u ON r.user_id = u.id
             WHERE r.store_id = ?
             ORDER BY r.created_at DESC`,
            [storeId]
        );

        // Generate CSV content
        const csvHeader = 'User Name,User Email,Rating,Date\n';
        const csvRows = ratings.map(rating => 
            `"${rating.name}","${rating.email}",${rating.rating},"${rating.created_at}"`
        ).join('\n');
        
        const csvContent = csvHeader + csvRows;

        // Set response headers for CSV download
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${stores[0].name}_ratings.csv"`);
        
        res.send(csvContent);
    } catch (error) {
        console.error('Export store data error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

module.exports = router;
