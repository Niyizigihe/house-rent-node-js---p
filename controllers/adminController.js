const { pool } = require('../config/database');

/**
 * Renders the admin dashboard.
 * Fetches all landlords (pending, verified, suspended)
 */
exports.getDashboard = async (req, res) => {
    try {
        const [landlords] = await pool.execute(
            `SELECT id, first_name, last_name, email, phone, verification_status
             FROM users
             WHERE user_type = 'landlord'
             ORDER BY verification_status = 'pending' DESC, created_at ASC`
        );

        res.render('pages/admin/dashboard', {
            title: req.__('admin.dashboard_title', 'Admin Dashboard'),
            activeNav: 'admin',
            landlords: landlords
        });

    } catch (err) {
        console.error('Admin Dashboard Error:', err);
        req.flash('error_msg', req.__('common.server_error_message', 'An error occurred.'));
        res.redirect('/');
    }
};

/**
 * Renders the details page for a single landlord.
 */
exports.getUserDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const [users] = await pool.execute(
            `SELECT id, first_name, last_name, email, phone, verification_status, verification_message
             FROM users
             WHERE id = ? AND user_type = 'landlord'`,
            [id]
        );

        if (users.length === 0) {
            req.flash('error_msg', req.__('admin.user_not_found', 'Landlord not found.'));
            return res.redirect('/admin/dashboard');
        }

        res.render('pages/admin/user-details', {
            title: req.__('admin.user_details', 'Landlord Details'),
            activeNav: 'admin',
            landlord: users[0]
        });

    } catch (err) {
        console.error('Get User Details Error:', err);
        req.flash('error_msg', req.__('common.server_error_message', 'An error occurred.'));
        res.redirect('/admin/dashboard');
    }
};

/**
 * Handles updating a landlord's verification status.
 */
exports.postUpdateStatus = async (req, res) => {
    const { id } = req.params;
    const { status, message } = req.body;
    const adminId = req.session.user.id;

    if (!['verified', 'suspended'].includes(status)) {
        req.flash('error_msg', req.__('admin.invalid_status', 'Invalid status selected.'));
        return res.redirect(`/admin/user/${id}`);
    }

    // Set message to null if status is 'verified'
    const verification_message = (status === 'verified') ? null : (message || null);

    try {
        await pool.execute(
            `UPDATE users
             SET verification_status = ?, verification_message = ?
             WHERE id = ? AND user_type = 'landlord'`,
            [status, verification_message, id]
        );

        // --- IMPORTANT ---
        // If the admin updates *their own* account (unlikely, but possible)
        // or if we need to update a user's session *while they are logged in*,
        // we would need to find their session and update it.
        // For now, this just updates the database.

        req.flash('success_msg', req.__('admin.update_success_msg', 'Landlord status updated successfully.'));
        res.redirect('/admin/dashboard');

    } catch (err) {
        console.error('Update Status Error:', err);
        req.flash('error_msg', req.__('admin.update_error_msg', 'Failed to update landlord status.'));
        res.redirect(`/admin/user/${id}`);
    }
};