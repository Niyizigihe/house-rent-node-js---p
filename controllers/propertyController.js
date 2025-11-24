const { pool } = require('../config/database');
const { validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');

// --- Helper function to delete files ---
const deleteFile = (filePath) => {
    const fullPath = path.join(__dirname, '..', 'public', filePath);
    fs.unlink(fullPath, (err) => {
        if (err) console.error(`Failed to delete image: ${fullPath}`, err);
    });
};

/**
 * Renders the "Add Property" form.
 */
exports.getAddProperty = (req, res) => {
    res.render('pages/add-property', {
        title: req.__('properties.add_title', 'Add New Property'),
        activeNav: 'properties',
        oldInput: {},
        errors: []
    });
};

/**
 * Handles the "Add Property" form submission.
 */
exports.postAddProperty = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        if (req.files) {
            req.files.forEach(file => deleteFile('/' + file.path.replace(/\\/g, '/').split('public/')[1]));
        }
        const translatedErrors = errors.array().map(err => ({ ...err, msg: req.__(err.msg) }));
        
        return res.status(422).render('pages/add-property', {
            title: req.__('properties.add_title', 'Add New Property'),
            activeNav: 'properties',
            oldInput: req.body,
            errors: translatedErrors // Pass translated errors
        });
    }

    const landlord_id = req.session.user.id;
    const {
        title, description, property_type, price, currency, period,
        location, district, sector, cell, latitude, longitude,
        bedrooms, bathrooms, area_sqft,
        is_furnished, has_kitchen, has_bathroom, has_internet,
        has_water, has_electricity, has_parking, has_security,
        proximity_university, proximity_school, proximity_hospital, proximity_market
    } = req.body;

    const images = req.files;
    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [propertyResult] = await connection.execute(
            `INSERT INTO properties (
                landlord_id, title, description, property_type, price, currency, period,
                location, district, sector, cell, latitude, longitude,
                bedrooms, bathrooms, area_sqft,
                is_furnished, has_kitchen, has_bathroom, has_internet,
                has_water, has_electricity, has_parking, has_security,
                proximity_university, proximity_school, proximity_hospital, proximity_market,
                status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [
                landlord_id, title, description, property_type, price, currency, period,
                location, district, sector || null, cell || null, latitude || null, longitude || null,
                bedrooms || 0, bathrooms || 0, area_sqft || null,
                is_furnished ? 1 : 0, has_kitchen ? 1 : 0, has_bathroom ? 1 : 0, has_internet ? 1 : 0,
                has_water ? 1 : 0, has_electricity ? 1 : 0, has_parking ? 1 : 0, has_security ? 1 : 0,
                proximity_university || null, proximity_school || null, proximity_hospital || null, proximity_market || null
            ]
        );

        const property_id = propertyResult.insertId;

        for (let i = 0; i < images.length; i++) {
            const image = images[i];
            const image_url = '/' + image.path.replace(/\\/g, '/').split('public/')[1];
            
            await connection.execute(
                'INSERT INTO property_images (property_id, image_url, is_primary) VALUES (?, ?, ?)',
                [property_id, image_url, (i === 0)]
            );
        }

        await connection.commit();
        
        req.flash('success_msg', req.__('properties.add_success', 'Property listed successfully! It is now pending admin approval.'));
        res.redirect('/properties/my-properties');

    } catch (err) {
        if (connection) await connection.rollback();
        console.error('Add Property Error:', err);
        if (req.files) {
            req.files.forEach(file => deleteFile('/' + file.path.replace(/\\/g, '/').split('public/')[1]));
        }
        req.flash('error_msg', req.__('common.server_error_message', 'An error occurred.'));
        res.redirect('/properties/add');
    } finally {
        if (connection) connection.release();
    }
};

/**
 * Renders the "My Properties" page for a landlord.
 */
exports.getMyProperties = async (req, res) => {
    const landlord_id = req.session.user.id;
    try {
        const [properties] = await pool.execute(
            `SELECT p.*,
                   (SELECT image_url FROM property_images WHERE property_id = p.id AND is_primary = TRUE LIMIT 1) as primary_image
            FROM properties p
            WHERE p.landlord_id = ?
            ORDER BY p.created_at DESC`,
            [landlord_id]
        );

        res.render('pages/my-properties', {
            title: req.__('navigation.my_properties', 'My Properties'),
            activeNav: 'properties',
            properties: properties
        });

    } catch (err) {
        console.error('Get My Properties Error:', err);
        req.flash('error_msg', req.__('common.server_error_message', 'An error occurred.'));
        res.redirect('/');
    }
};

/**
 * Renders the Edit Property form.
 */
exports.getEditProperty = async (req, res) => {
    const { id } = req.params;
    const landlord_id = req.session.user.id;

    try {
        const [propertyRows] = await pool.execute(
            'SELECT * FROM properties WHERE id = ? AND landlord_id = ?',
            [id, landlord_id]
        );

        if (propertyRows.length === 0) {
            req.flash('error_msg', req.__('properties.error.not_found_or_auth', 'Property not found or you are not authorized.'));
            return res.redirect('/properties/my-properties');
        }
        
        const property = propertyRows[0];

        const [images] = await pool.execute(
            'SELECT * FROM property_images WHERE property_id = ? ORDER BY is_primary DESC',
            [id]
        );

        res.render('pages/edit-property', {
            title: req.__('properties.edit_title', 'Edit Property'),
            activeNav: 'properties',
            property: property,
            images: images,
            oldInput: property,
            errors: []
        });

    } catch (err) {
        console.error('Get Edit Property Error:', err);
        req.flash('error_msg', req.__('common.server_error_message', 'An error occurred.'));
        res.redirect('/properties/my-properties');
    }
};

/**
 * Handles the Edit Property form submission.
 */
exports.postEditProperty = async (req, res) => {
    const { id } = req.params;
    const landlord_id = req.session.user.id;
    const errors = validationResult(req);
    const new_images = req.files || []; // Ensure new_images is an array

    if (!errors.isEmpty()) {
        const translatedErrors = errors.array().map(err => ({ ...err, msg: req.__(err.msg) }));
        
        // Delete newly uploaded files if validation fails
        new_images.forEach(file => deleteFile('/' + file.path.replace(/\\/g, '/').split('public/')[1]));

        const [propertyRows] = await pool.execute('SELECT * FROM properties WHERE id = ? AND landlord_id = ?', [id, landlord_id]);
        const [images] = await pool.execute('SELECT * FROM property_images WHERE property_id = ?', [id]);

        return res.status(422).render('pages/edit-property', {
            title: req.__('properties.edit_title', 'Edit Property'),
            activeNav: 'properties',
            property: propertyRows[0],
            images: images,
            oldInput: req.body,
            errors: translatedErrors // Pass translated errors
        });
    }

    const {
        title, description, property_type, price, currency, period,
        location, district, sector, cell, latitude, longitude,
        bedrooms, bathrooms, area_sqft,
        is_furnished, has_kitchen, has_bathroom, has_internet,
        has_water, has_electricity, has_parking, has_security,
        proximity_university, proximity_school, proximity_hospital, proximity_market,
        images_to_delete
    } = req.body;

    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        await connection.execute(
            `UPDATE properties SET
                title=?, description=?, property_type=?, price=?, currency=?, period=?,
                location=?, district=?, sector=?, cell=?, latitude=?, longitude=?,
                bedrooms=?, bathrooms=?, area_sqft=?,
                is_furnished=?, has_kitchen=?, has_bathroom=?, has_internet=?,
                has_water=?, has_electricity=?, has_parking=?, has_security=?,
                proximity_university=?, proximity_school=?, proximity_hospital=?, proximity_market=?
             WHERE id = ? AND landlord_id = ?`,
            [
                title, description, property_type, price, currency, period,
                location, district, sector || null, cell || null, latitude || null, longitude || null,
                bedrooms || 0, bathrooms || 0, area_sqft || null,
                is_furnished ? 1 : 0, has_kitchen ? 1 : 0, has_bathroom ? 1 : 0, has_internet ? 1 : 0,
                has_water ? 1 : 0, has_electricity ? 1 : 0, has_parking ? 1 : 0, has_security ? 1 : 0,
                proximity_university || null, proximity_school || null, proximity_hospital || null, proximity_market || null,
                id, landlord_id
            ]
        );

        if (images_to_delete) {
            const idsToDelete = Array.isArray(images_to_delete) ? images_to_delete : [images_to_delete];
            const [imagesToDeleteRows] = await connection.execute(
                `SELECT image_url FROM property_images WHERE property_id = ? AND id IN (?)`,
                [id, idsToDelete]
            );
            imagesToDeleteRows.forEach(img => deleteFile(img.image_url));
            await connection.execute(
                `DELETE FROM property_images WHERE property_id = ? AND id IN (?)`,
                [id, idsToDelete]
            );
        }

        const [countResult] = await connection.execute(
            'SELECT COUNT(*) as image_count FROM property_images WHERE property_id = ?',
            [id]
        );
        let currentImageCount = countResult[0].image_count;

        if (currentImageCount + new_images.length > 10) {
            await connection.rollback();
            req.flash('error_msg', req.__('properties.error.image_limit_exceeded', 'Image limit (10) exceeded.'));
            new_images.forEach(file => deleteFile('/' + file.path.replace(/\\/g, '/').split('public/')[1]));
            return res.redirect(`/properties/edit/${id}`);
        }

        for (let i = 0; i < new_images.length; i++) {
            const image = new_images[i];
            const image_url = '/' + image.path.replace(/\\/g, '/').split('public/')[1];
            const is_primary = (currentImageCount === 0 && i === 0); 
            await connection.execute(
                'INSERT INTO property_images (property_id, image_url, is_primary) VALUES (?, ?, ?)',
                [id, image_url, is_primary]
            );
        }
        
        const [primaryCheck] = await connection.execute('SELECT 1 FROM property_images WHERE property_id = ? AND is_primary = TRUE', [id]);
        if(primaryCheck.length === 0) {
            await connection.execute(
                `UPDATE property_images SET is_primary = TRUE WHERE property_id = ? LIMIT 1`,
                [id]
            );
        }

        await connection.commit();
        req.flash('success_msg', req.__('properties.edit_success', 'Property updated successfully.'));
        res.redirect('/properties/my-properties');

    } catch (err) {
        if (connection) await connection.rollback();
        console.error('Edit Property Error:', err.message);
        new_images.forEach(file => deleteFile('/' + file.path.replace(/\\/g, '/').split('public/')[1]));
        req.flash('error_msg', req.__('common.server_error_message', 'An error occurred.'));
        res.redirect(`/properties/edit/${id}`);
    } finally {
        if (connection) connection.release();
    }
};

/**
 * Handles Status Update.
 */
exports.postUpdateStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const landlord_id = req.session.user.id;

    const allowed_statuses = ['active', 'inactive', 'rented'];
    if (!allowed_statuses.includes(status)) {
        req.flash('error_msg', req.__('admin.invalid_status', 'Invalid status selected.'));
        return res.redirect('/properties/my-properties');
    }

    try {
        await pool.execute(
            `UPDATE properties SET status = ?
             WHERE id = ? AND landlord_id = ? AND status != 'pending'`,
            [status, id, landlord_id]
        );
        req.flash('success_msg', req.__('properties.status_update_success', 'Property status updated.'));
        res.redirect('/properties/my-properties');
    } catch (err) {
        console.error('Update Status Error:', err);
        req.flash('error_msg', req.__('common.server_error_message', 'An error occurred.'));
        res.redirect('/properties/my-properties');
    }
};

/**
 * Handles Delete Property.
 */
exports.postDeleteProperty = async (req, res) => {
    const { id } = req.params;
    const landlord_id = req.session.user.id;

    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [images] = await connection.execute(
            `SELECT pi.image_url FROM property_images pi
             JOIN properties p ON p.id = pi.property_id
             WHERE pi.property_id = ? AND p.landlord_id = ?`,
            [id, landlord_id]
        );

        const [result] = await connection.execute(
            'DELETE FROM properties WHERE id = ? AND landlord_id = ?',
            [id, landlord_id]
        );

        if (result.affectedRows === 0) {
            throw new Error('Property not found or user not authorized');
        }

        images.forEach(img => deleteFile(img.image_url));

        await connection.commit();
        req.flash('success_msg', req.__('properties.delete_success', 'Property deleted successfully.'));
        res.redirect('/properties/my-properties');

    } catch (err) {
        if (connection) await connection.rollback();
        console.error('Delete Property Error:', err);
        req.flash('error_msg', req.__('properties.delete_error', 'Failed to delete property.'));
        res.redirect('/properties/my-properties');
    } finally {
        if (connection) connection.release();
    }
};
// ... (Add this function alongside your others)

/**
 * Renders the public Property Details page.
 */
exports.getPropertyDetails = async (req, res) => {
    const { id } = req.params;
    try {
        // 1. Fetch property details
        const [propertyRows] = await pool.execute(
            'SELECT * FROM properties WHERE id = ? AND (status = "active" OR status = "rented")',
            [id]
        );

        if (propertyRows.length === 0) {
            // No property found, or it's pending/inactive
            req.flash('error_msg', req.__('properties.error.not_found_public', 'Property not found or is no longer available.'));
            return res.redirect('/properties');
        }
        
        const property = propertyRows[0];

        // 2. Fetch all images
        const [images] = await pool.execute(
            'SELECT * FROM property_images WHERE property_id = ? ORDER BY is_primary DESC',
            [id]
        );

        // 3. Fetch landlord (owner) info
        const [landlordRows] = await pool.execute(
            'SELECT first_name, last_name, email, phone FROM users WHERE id = ?',
            [property.landlord_id]
        );
        const landlord = landlordRows[0];

        res.render('pages/property-details', {
            title: property.title,
            activeNav: 'properties',
            property: property,
            images: images,
            landlord: landlord
        });

    } catch (err) {
        console.error('Get Property Details Error:', err);
        req.flash('error_msg', req.__('common.server_error_message', 'An error occurred.'));
        res.redirect('/properties');
    }
};