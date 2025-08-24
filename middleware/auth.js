const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ 
                success: false, 
                message: 'Access token required' 
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user details from database
        const [users] = await pool.execute(
            'SELECT id, name, email, role, address FROM users WHERE id = ?',
            [decoded.userId]
        );

        if (users.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid token' 
            });
        }

        req.user = users[0];
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false, 
                message: 'Token expired' 
            });
        }
        return res.status(403).json({ 
            success: false, 
            message: 'Invalid token' 
        });
    }
};

// Middleware to check if user has specific role
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false, 
                message: 'Authentication required' 
            });
        }

        if (Array.isArray(roles)) {
            if (!roles.includes(req.user.role)) {
                return res.status(403).json({ 
                    success: false, 
                    message: 'Insufficient permissions' 
                });
            }
        } else {
            if (req.user.role !== roles) {
                return res.status(403).json({ 
                    success: false, 
                    message: 'Insufficient permissions' 
                });
            }
        }

        next();
    };
};

// Middleware to check if user is store owner of specific store
const requireStoreOwnership = async (req, res, next) => {
    try {
        if (req.user.role !== 'store_owner') {
            return res.status(403).json({ 
                success: false, 
                message: 'Store owner access required' 
            });
        }

        const storeId = req.params.storeId || req.body.storeId;
        if (!storeId) {
            return res.status(400).json({ 
                success: false, 
                message: 'Store ID required' 
            });
        }

        const [stores] = await pool.execute(
            'SELECT * FROM stores WHERE id = ? AND owner_id = ?',
            [storeId, req.user.id]
        );

        if (stores.length === 0) {
            return res.status(403).json({ 
                success: false, 
                message: 'Access denied to this store' 
            });
        }

        req.store = stores[0];
        next();
    } catch (error) {
        console.error('Store ownership check error:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Internal server error' 
        });
    }
};

module.exports = {
    authenticateToken,
    requireRole,
    requireStoreOwnership
};
