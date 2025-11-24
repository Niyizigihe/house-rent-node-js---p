const { body } = require('express-validator');
const { pool } = require('../config/database');

exports.registerValidators = [
    // First Name
    body('first_name').trim()
        .notEmpty().withMessage('auth.first_name_required')
        .isLength({ min: 2, max: 100 }).withMessage('auth.first_name_length'),

    // Last Name
    body('last_name').trim()
        .notEmpty().withMessage('auth.last_name_required')
        .isLength({ min: 2, max: 100 }).withMessage('auth.last_name_length'),

    // Email
    body('email').trim()
        .isEmail().withMessage('auth.email_invalid')
        .normalizeEmail()
        .custom(async (value) => {
            try {
                const [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [value]);
                if (users.length > 0) {
                    return Promise.reject('auth.email_in_use');
                }
            } catch (err) {
                // Handle database errors
                console.error("Database error in email validation:", err);
                return Promise.reject('auth.register_error');
            }
        }),

    // Phone (Using your regex)
    body('phone').trim()
        .matches(/^(\+?250)?[0-9]{9}$/).withMessage('auth.phone_invalid'),

    // Password (Using your complexity rules)
    body('password')
        .isLength({ min: 8 }).withMessage('auth.password_length')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('auth.password_complexity'),

    // Confirm Password
    body('confirm_password').trim()
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('auth.password_mismatch');
            }
            return true;
        }),

    // User Type
    body('user_type')
        .isIn(['tenant', 'landlord']).withMessage('auth.user_type_invalid')
];

exports.loginValidators = [
    body('email')
        .isEmail().withMessage('auth.email_invalid')
        .normalizeEmail(),
    
    body('password')
        .notEmpty().withMessage('auth.password_required')
];

// We are not exporting handleValidationErrors because
// errors are handled in authController.js for server-side rendering.

// ... (at the end of the file, after exports.loginValidators)

exports.validateProperty = [
    body('title').trim()
        .notEmpty().withMessage('properties.error.title_required')
        .isLength({ min: 10, max: 255 }).withMessage('properties.error.title_length'),

    body('description').trim()
        .notEmpty().withMessage('properties.error.desc_required')
        .isLength({ min: 50 }).withMessage('properties.error.desc_length'),

    body('property_type').isIn(['single_room', 'ghetto', 'apartment', 'house', 'commercial'])
        .withMessage('properties.error.type_invalid'),

    body('price').isFloat({ min: 1 })
        .withMessage('properties.error.price_invalid'),

    body('currency').isIn(['RWF', 'USD'])
        .withMessage('properties.error.currency_invalid'),

    body('period').isIn(['daily', 'weekly', 'monthly', 'yearly'])
        .withMessage('properties.error.period_invalid'),

    body('location').trim().notEmpty().withMessage('properties.error.location_required'),
    body('district').trim().notEmpty().withMessage('properties.error.district_required'),
    
    // Optional fields
    body('sector').trim().optional(),
    body('cell').trim().optional(),
    body('latitude').isFloat().optional({ checkFalsy: true }),
    body('longitude').isFloat().optional({ checkFalsy: true }),
    body('bedrooms').isInt({ min: 0 }).optional({ checkFalsy: true }),
    body('bathrooms').isInt({ min: 0 }).optional({ checkFalsy: true }),
    body('area_sqft').isInt({ min: 0 }).optional({ checkFalsy: true }),

    // Checkboxes (amenities)
    body('is_furnished').toBoolean(),
    body('has_kitchen').toBoolean(),
    body('has_bathroom').toBoolean(),
    body('has_internet').toBoolean(),
    body('has_water').toBoolean(),
    body('has_electricity').toBoolean(),
    body('has_parking').toBoolean(),
    body('has_security').toBoolean(),

    // Proximity (optional)
    body('proximity_university').trim().optional(),
    body('proximity_school').trim().optional(),
    body('proximity_hospital').trim().optional(),
    body('proximity_market').trim().optional(),

    // Custom check for images (ensure at least one was uploaded)
    body('images').custom((value, { req }) => {
        if (!req.files || req.files.length === 0) {
            throw new Error('properties.error.image_required');
        }
        return true;
    })
];

// ... (at the end of the file)

// --- NEW: Validation for the Edit form ---
// This is a copy of validateProperty, but with the image check removed
exports.validatePropertyEdit = [
    body('title').trim()
        .notEmpty().withMessage('properties.error.title_required')
        .isLength({ min: 10, max: 255 }).withMessage('properties.error.title_length'),
    // ... (copy all other rules from validateProperty)
    body('description').trim()
        .notEmpty().withMessage('properties.error.desc_required')
        .isLength({ min: 50 }).withMessage('properties.error.desc_length'),
    body('property_type').isIn(['single_room', 'ghetto', 'apartment', 'house', 'commercial'])
        .withMessage('properties.error.type_invalid'),
    body('price').isFloat({ min: 1 })
        .withMessage('properties.error.price_invalid'),
    body('currency').isIn(['RWF', 'USD'])
        .withMessage('properties.error.currency_invalid'),
    body('period').isIn(['daily', 'weekly', 'monthly', 'yearly'])
        .withMessage('properties.error.period_invalid'),
    body('location').trim().notEmpty().withMessage('properties.error.location_required'),
    body('district').trim().notEmpty().withMessage('properties.error.district_required'),
    
    // Optional fields
    body('sector').trim().optional(),
    body('cell').trim().optional(),
    body('latitude').isFloat().optional({ checkFalsy: true }),
    body('longitude').isFloat().optional({ checkFalsy: true }),
    body('bedrooms').isInt({ min: 0 }).optional({ checkFalsy: true }),
    body('bathrooms').isInt({ min: 0 }).optional({ checkFalsy: true }),
    body('area_sqft').isInt({ min: 0 }).optional({ checkFalsy: true }),
    body('is_furnished').toBoolean(),
    body('has_kitchen').toBoolean(),
    body('has_bathroom').toBoolean(),
    body('has_internet').toBoolean(),
    body('has_water').toBoolean(),
    body('has_electricity').toBoolean(),
    body('has_parking').toBoolean(),
    body('has_security').toBoolean(),
    body('proximity_university').trim().optional(),
    body('proximity_school').trim().optional(),
    body('proximity_hospital').trim().optional(),
    body('proximity_market').trim().optional(),
    // We do NOT check for new images here, as editing text only is allowed.
];

// --- NEW: Validation for the Status Update ---
exports.validateStatusUpdate = [
    body('status').isIn(['active', 'inactive', 'rented'])
        .withMessage('admin.invalid_status')
];