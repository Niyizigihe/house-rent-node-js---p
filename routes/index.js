const express = require('express');
const { pool } = require('../config/database');
// --- UPDATE: Import middleware ---
const { optionalAuth, protected, checkVerification } = require('../middleware/auth'); 
const router = express.Router();

// Homepage route
// --- UPDATE: Apply middleware ---
// Use optionalAuth (if you have it) for guests
// Use 'protected' and 'checkVerification' for logged-in users.
// For simplicity, let's make the homepage require login for now.
// If you want guests to see it, you need more complex logic.
// Let's assume 'optionalAuth' is middleware that just adds req.session.user if it exists, but doesn't block.
// We will apply our new middleware *after* it.
router.get('/', optionalAuth, (req, res, next) => {
    // If user is logged in, check their verification
    if (req.session.user) {
        return checkVerification(req, res, next);
    }
    // If no user, just continue
    next();
}, async (req, res) => { // This is the original route handler
    try {
        // Get featured properties
        const [featuredProperties] = await pool.execute(`
            SELECT p.*, u.first_name, u.last_name, u.phone,
                   (SELECT image_url FROM property_images WHERE property_id = p.id AND is_primary = TRUE LIMIT 1) as primary_image
            FROM properties p
            JOIN users u ON p.landlord_id = u.id
            WHERE p.status = 'active'
            ORDER BY p.created_at DESC
            LIMIT 8
        `);

        // ... (rest of your homepage logic) ...
        // Get property counts by type
        const [propertyCounts] = await pool.execute(`
            SELECT property_type, COUNT(*) as count
            FROM properties
            WHERE status = 'active'
            GROUP BY property_type
        `);
        
        // Get university areas...
        const universities = [
            { name: 'University of Rwanda', code: 'UR', properties: 200 },
            { name: 'INES Ruhengeri', code: 'INES', properties: 150 },
            { name: 'ULK Kigali', code: 'ULK', properties: 180 },
            { name: 'Adventist University', code: 'AUCA', properties: 120 }
        ];

        res.render('pages/index', {
            title: req.__('app.slogan'), // Using slogan for homepage title
            featuredProperties,
            propertyCounts,
            universities
            // 'user' is now globally available from app.js, no need to pass
        });

    } catch (error) {
        console.error('Homepage error:', error);
        res.status(500).render('pages/error', {
            title: req.__('common.server_error', 'Server Error'),
            message: req.__('common.server_error_message', 'Failed to load homepage. Please try again later.')
        });
    }
});

// Properties listing page
// --- UPDATE: Apply same logic as homepage ---
router.get('/properties', optionalAuth, (req, res, next) => {
    if (req.session.user) {
        return checkVerification(req, res, next);
    }
    next();
}, async (req, res) => {
    // ... (rest of your /properties logic) ...
     try {
        const {
            type, location, min_price, max_price, bedrooms,
            district, page = 1
        } = req.query;

        const limit = 12;
        const offset = (page - 1) * limit;

        let query = `
            SELECT p.*, u.first_name, u.last_name, u.phone,
                   (SELECT image_url FROM property_images WHERE property_id = p.id AND is_primary = TRUE LIMIT 1) as primary_image
            FROM properties p
            JOIN users u ON p.landlord_id = u.id
            WHERE p.status = 'active'
        `;
        let countQuery = `SELECT COUNT(*) as total FROM properties p WHERE p.status = 'active'`;
        const params = [];
        const countParams = [];

        // Build filters
        if (type) {
            query += ' AND p.property_type = ?';
            countQuery += ' AND p.property_type = ?';
            params.push(type);
            countParams.push(type);
        }
        // ... (all your other filters) ...
        if (location) {
            query += ' AND (p.location LIKE ? OR p.district LIKE ? OR p.sector LIKE ?)';
            countQuery += ' AND (p.location LIKE ? OR p.district LIKE ? OR p.sector LIKE ?)';
            const locationParam = `%${location}%`;
            params.push(locationParam, locationParam, locationParam);
            countParams.push(locationParam, locationParam, locationParam);
        }
        if (min_price) {
            query += ' AND p.price >= ?';
            countQuery += ' AND p.price >= ?';
            params.push(min_price);
            countParams.push(min_price);
        }
        if (max_price) {
            query += ' AND p.price <= ?';
            countQuery += ' AND p.price <= ?';
            params.push(max_price);
            countParams.push(max_price);
        }
        if (bedrooms) {
            query += ' AND p.bedrooms = ?';
            countQuery += ' AND p.bedrooms = ?';
            params.push(bedrooms);
            countParams.push(bedrooms);
        }
        if (district) {
            query += ' AND p.district = ?';
            countQuery += ' AND p.district = ?';
            params.push(district);
            countParams.push(district);
        }

        // Add pagination
        query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        // Execute queries
        const [properties] = await pool.execute(query, params);
        const [[countResult]] = await pool.execute(countQuery, countParams);
        const totalProperties = countResult.total;
        const totalPages = Math.ceil(totalProperties / limit);

        // Get districts for filter
        const [districts] = await pool.execute(`
            SELECT DISTINCT district FROM properties WHERE status = 'active' ORDER BY district
        `);

        res.render('pages/properties', {
            title: req.__('navigation.properties', 'Properties'),
            properties,
            currentPage: parseInt(page),
            totalPages,
            totalProperties,
            filters: req.query,
            districts: districts.map(d => d.district)
        });

    } catch (error) {
        console.error('Properties page error:', error);
        res.status(500).render('pages/error', {
            title: req.__('common.server_error', 'Server Error'),
            message: req.__('common.server_error_message', 'Failed to load properties. Please try again later.')
        });
    }
});

// About page
// --- UPDATE: Apply same logic ---
router.get('/about', optionalAuth, (req, res, next) => {
    if (req.session.user) {
        return checkVerification(req, res, next);
    }
    next();
}, (req, res) => {
    res.render('pages/about', {
        title: req.__('navigation.about', 'About Us')
    });
});

// Contact page
// --- UPDATE: Apply same logic ---
router.get('/contact', optionalAuth, (req, res, next) => {
    if (req.session.user) {
        return checkVerification(req, res, next);
    }
    next();
}, (req, res) => {
    res.render('pages/contact', {
        title: req.__('navigation.contact', 'Contact Us')
    });
});

module.exports = router;