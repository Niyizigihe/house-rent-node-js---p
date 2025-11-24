const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

// ... (getRegister function remains the same) ...
exports.getRegister = (req, res) => {
    res.render('pages/register', {
        title: req.__('auth.register'),
        activeNav: '',
        oldInput: {
            first_name: '', last_name: '', email: '', phone: '', user_type: 'tenant'
        }
    });
};

/**
 * Handles the registration form submission.
 * --- UPDATED ---
 */
exports.postRegister = async (req, res) => {
    const { first_name, last_name, email, phone, user_type, password } = req.body;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const translatedErrors = errors.array().map(err => ({ ...err, msg: req.__(err.msg) }));
        req.flash('errors', translatedErrors);
        return res.status(422).render('pages/register', {
            title: req.__('auth.register'),
            activeNav: '',
            errors: req.flash('errors'),
            oldInput: { first_name, last_name, email, phone, user_type }
        });
    }

    try {
        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 12);

        // --- UPDATE: Set verification_status based on user_type ---
        // Tenants are verified automatically. Landlords must be approved.
        const verification_status = (user_type === 'tenant') ? 'verified' : 'pending';

        // Save to database
        const [result] = await pool.execute(
            `INSERT INTO users (first_name, last_name, email, phone, password_hash, user_type, verification_status)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [first_name, last_name, email, phone, hashedPassword, user_type, verification_status]
        );

        req.flash('success_msg', req.__('auth.register_success', 'Registration successful! Please log in.'));
        res.redirect('/auth/login');

    } catch (err) {
        console.error('Registration Error:', err);
        if (err.code === 'ER_DUP_ENTRY') {
             req.flash('error_msg', req.__('auth.email_in_use'));
        } else {
            req.flash('error_msg', req.__('auth.register_error', 'An error occurred during registration. Please try again.'));
        }
        res.redirect('/auth/register');
    }
};

// ... (getLogin function remains the same) ...
exports.getLogin = (req, res) => {
    res.render('pages/login', {
        title: req.__('auth.login'),
        activeNav: '',
        oldInput: { email: '' }
    });
};

/**
 * Handles the login form submission.
 * --- UPDATED ---
 */
exports.postLogin = async (req, res) => {
    const { email, password } = req.body;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
       const translatedErrors = errors.array().map(err => ({ ...err, msg: req.__(err.msg) }));
       req.flash('errors', translatedErrors);
       return res.status(422).render('pages/login', {
            title: req.__('auth.login'),
            activeNav: '',
            errors: req.flash('errors'),
            oldInput: { email }
        });
    }

    try {
        // Find user by email
        // --- UPDATE: Fetch new verification columns ---
        const [users] = await pool.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        
        if (users.length === 0) {
            req.flash('error_msg', req.__('auth.invalid_credentials', 'Invalid email or password.'));
            return res.status(422).render('pages/login', {
                title: req.__('auth.login'),
                activeNav: '',
                error_msg: req.flash('error_msg'),
                oldInput: { email }
            });
        }

        const user = users[0];

        // Check password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            req.flash('error_msg', req.__('auth.invalid_credentials', 'Invalid email or password.'));
            return res.status(422).render('pages/login', {
                title: req.__('auth.login'),
                activeNav: '',
                error_msg: req.flash('error_msg'),
                oldInput: { email }
            });
        }

        // --- SUCCESSFUL LOGIN ---
        // --- UPDATE: Store new columns in session ---
        req.session.user = {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            user_type: user.user_type,
            verification_status: user.verification_status, // <-- NEW
            verification_message: user.verification_message // <-- NEW
        };

        // Save session and redirect
        req.session.save((err) => {
            if (err) {
                console.error('Session save error:', err);
                req.flash('error_msg', 'Failed to log in. Please try again.');
                return res.redirect('/auth/login');
            }
            
            // --- UPDATE: Check verification status *immediately* after login ---
            // This will send unverified landlords straight to the pending page.
            // All other users (tenants, admins, verified landlords) go to the homepage.
            if (user.user_type === 'landlord' && user.verification_status !== 'verified') {
                return res.redirect('/auth/pending-verification');
            }
            
            res.redirect('/');
        });

    } catch (err) {
        console.error('Login Error:', err);
        req.flash('error_msg', req.__('auth.login_error', 'An error occurred. Please try again.'));
        res.redirect('/auth/login');
    }
};

/**
 * --- NEW FUNCTION ---
 * Renders the pending verification page.
 */
exports.getPendingVerification = (req, res) => {
    const user = req.session.user;

    // This should only be reachable by landlords, but we check just in case
    if (user.user_type !== 'landlord' || user.verification_status === 'verified') {
        return res.redirect('/');
    }

    res.render('pages/pending-verification', {
        title: req.__('auth.pending.title', 'Account Verification Pending'),
        activeNav: '',
        user: user // Pass the full user object
    });
};


// ... (getLogout function remains the same) ...
exports.getLogout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout Error:', err);
            return res.redirect('/');
        }
        res.clearCookie('connect.sid'); // Clear the session cookie
        res.redirect('/auth/login');
    });
};