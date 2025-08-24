const { body, validationResult } = require('express-validator');

// Validation rules for user registration and updates
const userValidationRules = [
    body('name')
        .isLength({ min: 20, max: 60 })
        .withMessage('Name must be between 20 and 60 characters')
        .trim()
        .escape(),
    
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail(),
    
    body('address')
        .isLength({ max: 400 })
        .withMessage('Address must not exceed 400 characters')
        .trim()
        .escape(),
    
    body('password')
        .isLength({ min: 8, max: 16 })
        .withMessage('Password must be between 8 and 16 characters')
        .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/)
        .withMessage('Password must contain at least one uppercase letter and one special character'),
    
    body('role')
        .optional()
        .isIn(['system_admin', 'normal_user', 'store_owner'])
        .withMessage('Invalid role specified')
];

// Validation rules for store creation and updates
const storeValidationRules = [
    body('name')
        .notEmpty()
        .withMessage('Store name is required')
        .trim()
        .escape(),
    
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail(),
    
    body('address')
        .isLength({ max: 400 })
        .withMessage('Address must not exceed 400 characters')
        .trim()
        .escape(),
    
    body('owner_id')
        .isInt()
        .withMessage('Owner ID must be a valid integer')
];

// Validation rules for rating submission
const ratingValidationRules = [
    body('rating')
        .isInt({ min: 1, max: 5 })
        .withMessage('Rating must be between 1 and 5'),
    
    body('store_id')
        .isInt()
        .withMessage('Store ID must be a valid integer')
];

// Validation rules for login
const loginValidationRules = [
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail(),
    
    body('password')
        .notEmpty()
        .withMessage('Password is required')
];

// Validation rules for password update
const passwordUpdateValidationRules = [
    body('currentPassword')
        .notEmpty()
        .withMessage('Current password is required'),
    
    body('newPassword')
        .isLength({ min: 8, max: 16 })
        .withMessage('New password must be between 8 and 16 characters')
        .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/)
        .withMessage('New password must contain at least one uppercase letter and one special character')
];

// Validation rules for search and filters
const searchValidationRules = [
    body('search')
        .optional()
        .isString()
        .withMessage('Search term must be a string')
        .trim()
        .escape(),
    
    body('filters')
        .optional()
        .isObject()
        .withMessage('Filters must be an object'),
    
    body('filters.name')
        .optional()
        .isString()
        .withMessage('Name filter must be a string')
        .trim()
        .escape(),
    
    body('filters.email')
        .optional()
        .isEmail()
        .withMessage('Email filter must be a valid email')
        .normalizeEmail(),
    
    body('filters.address')
        .optional()
        .isString()
        .withMessage('Address filter must be a string')
        .trim()
        .escape(),
    
    body('filters.role')
        .optional()
        .isIn(['system_admin', 'normal_user', 'store_owner'])
        .withMessage('Invalid role filter'),
    
    body('sortBy')
        .optional()
        .isIn(['name', 'email', 'address', 'role', 'created_at', 'rating'])
        .withMessage('Invalid sort field'),
    
    body('sortOrder')
        .optional()
        .isIn(['asc', 'desc'])
        .withMessage('Sort order must be either "asc" or "desc"')
];

// Middleware to check for validation errors
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map(error => ({
                field: error.path,
                message: error.msg
            }))
        });
    }
    next();
};

// Sanitize query parameters for search
const sanitizeQueryParams = (req, res, next) => {
    if (req.query.search) {
        req.query.search = req.query.search.trim().replace(/[<>]/g, '');
    }
    if (req.query.sortBy) {
        req.query.sortBy = req.query.sortBy.trim();
    }
    if (req.query.sortOrder) {
        req.query.sortOrder = req.query.sortOrder.toLowerCase();
    }
    next();
};

module.exports = {
    userValidationRules,
    storeValidationRules,
    ratingValidationRules,
    loginValidationRules,
    passwordUpdateValidationRules,
    searchValidationRules,
    handleValidationErrors,
    sanitizeQueryParams
};
