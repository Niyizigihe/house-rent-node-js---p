// This new middleware file helps protect routes.
// We can use this to ensure only logged-in users or specific user types can access certain pages.

/**
 * Middleware to check if a user is logged in.
 * If not, it redirects to the login page.
 */
const isLoggedIn = (req, res, next) => {
    if (req.session.user) {
        // User is logged in, proceed to the next middleware or route handler
        return next();
    }
    // User is not logged in, redirect to login page
    // We can add a query parameter to redirect back after login
    res.redirect('/auth/login?redirect=' + encodeURIComponent(req.originalUrl));
};

/**
 * Middleware to check if a user is a 'landlord'.
 * This should be used *after* isLoggedIn.
 */
const isLandlord = (req, res, next) => {
    if (req.session.user && (req.session.user.user_type === 'landlord' || req.session.user.user_type === 'admin')) {
        // User is a landlord or admin, proceed
        return next();
    }
    
    // User is not a landlord, send a "Forbidden" error
    // We'll render the error page with a specific message
    const title = req.__ ? req.__('error_forbidden_title') : 'Access Denied';
    const message = req.__ ? req.__('error_forbidden_message') : 'You do not have permission to access this page.';
    
    res.status(403).render('pages/error', {
        title: title,
        message: message,
        __: res.__, // Pass translation function
        // Pass language data for the error page layout
        currentLocale: req.locale || 'en',
        availableLocales: req.i18n.getLocales(),
        languageNames: req.i18n.getCatalog(req.locale)
    });
};

/**
 * Middleware to check if a user is an 'admin'.
 * This should be used *after* isLoggedIn.
 */
const isAdmin = (req, res, next) => {
    if (req.session.user && req.session.user.user_type === 'admin') {
        // User is an admin, proceed
        return next();
    }

    // User is not an admin, send a "Forbidden" error
    const title = req.__ ? req.__('error_forbidden_title') : 'Access Denied';
    const message = req.__ ? req.__('error_forbidden_message') : 'You do not have permission to access this page.';
    
    res.status(403).render('pages/error', {
        title: title,
        message: message,
        __: res.__,
        currentLocale: req.locale || 'en',
        availableLocales: req.i18n.getLocales(),
        languageNames: req.i18n.getCatalog(req.locale)
    });
};

module.exports = {
    isLoggedIn,
    isLandlord,
    isAdmin
};