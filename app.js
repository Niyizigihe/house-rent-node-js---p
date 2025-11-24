const express = require('express');
const path = require('path');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const flash = require('connect-flash'); // <-- IMPORT FLASH
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import configurations
const sessionConfig = require('./config/session');
const i18n = require('./config/i18n');
// Assuming you have this file from your description
const { helmetConfig, generateCsrfToken } = require('./middleware/security'); 

// Security middleware
app.use(helmetConfig);
app.use(compression());

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Session middleware
app.use(session(sessionConfig));

// i18n middleware
app.use(i18n.init);

// CSRF token generation
app.use(generateCsrfToken);

// --- ADD FLASH MIDDLEWARE ---
app.use(flash()); 
// ----------------------------

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Language switcher route (from our previous fix)
app.get('/language/:locale', (req, res) => {
    const { locale } = req.params;
    const availableLocales = ['en', 'fr', 'rw', 'sw']; // Updated locales
    if (availableLocales.includes(locale)) {
        res.cookie('language', locale, { 
            maxAge: 365 * 24 * 60 * 60 * 1000,
            path: '/'
        });
    }
    const referer = req.get('Referer') || '/';
    if (referer.includes('/language/')) {
        res.redirect('/');
    } else {
        res.redirect(referer);
    }
});

// Make __ and flash messages available in all views
app.use((req, res, next) => {
    res.locals.__ = req.__;
    res.locals.currentLocale = req.getLocale();
    res.locals.availableLocales = ['en', 'fr', 'rw', 'sw']; // <-- UPDATED
    res.locals.languageNames = {
        en: 'English',
        fr: 'Français',
        rw: 'Kinyarwanda',
        sw: 'Kiswahili' // <-- ADDED
    };
    
    // --- MAKE FLASH MESSAGES AVAILABLE ---
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.errors = req.flash('errors');
    // --- END FLASH ---

    // Make user session available in all views
    res.locals.user = req.session.user;
    // Make CSRF token available in all forms
    res.locals.csrfToken = req.csrfToken ? req.csrfToken() : '';


    next();
});

// Routes
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const propertyRoutes = require('./routes/properties');
const adminRoutes = require('./routes/admin');
const authMiddleware = require('./middleware/auth');

app.use('/', indexRoutes);
app.use('/auth', authRoutes);
app.use('/properties', propertyRoutes);
app.use('/admin', adminRoutes);

// Make __ and flash messages available in all views
app.use((req, res, next) => {
    // ... (all your res.locals logic)
    res.locals.user = req.session.user;
    res.locals.csrfToken = req.csrfToken ? req.csrfToken() : '';
    next();
});

// --- 3. ADD GLOBAL VERIFICATION CHECK HERE ---
// This runs *after* the session user is set, but *before*
// any of the app.use('/...') routes are processed.
app.use(authMiddleware.checkGlobalVerification);

// 404 handler
app.use((req, res) => {
    res.status(404).render('pages/error', {
        title: '404 - Page Not Found',
        message: 'The page you are looking for does not exist.' // <-- Changed 'error' to 'message'
        // user is now globally available via res.locals
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).render('pages/error', {
        title: 'Error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong' // <-- Changed 'error' to 'message'
        // user is now globally available
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;