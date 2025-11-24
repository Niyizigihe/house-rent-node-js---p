const { pool } = require('../config/database');

/**
 * (optionalAuth)
 * Allows guests to pass, but attaches user to req if logged in.
 */
exports.optionalAuth = (req, res, next) => {
    // This is handled globally in app.js now, but we keep it
    // for any routes that might still be using it.
    next();
};

/**
 * (protected)
 * Ensures that a user is logged in.
 */
exports.protected = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error_msg', req.__('auth.please_log_in', 'Please log in to view this page.'));
    return res.redirect('/auth/login');
  }
  next();
};

/**
 * (guest)
 * Ensures that a user is NOT logged in.
 */
exports.guest = (req, res, next) => {
  if (req.session.user) {
    return res.redirect('/');
  }
  next();
};

/**
 * (checkVerification)
 * This was the OLD global check.
 * We leave it here in case any old routes still call it,
 * but it's replaced by checkGlobalVerification in app.js
 */
exports.checkVerification = (req, res, next) => {
  if (req.session.user) {
      const user = req.session.user;
      if (user.user_type === 'landlord' && user.verification_status !== 'verified') {
          const isAllowed = req.path === '/pending-verification' || req.path.startsWith('/auth/logout');
          if (!isAllowed) {
              return res.redirect('/auth/pending-verification');
          }
      }
  }
  next();
};

/**
 * (isLandlord)
 * Protects routes that only verified landlords can access.
 */
exports.isLandlord = (req, res, next) => {
  if (req.session.user && req.session.user.user_type === 'landlord' && req.session.user.verification_status === 'verified') {
    return next();
  }
  req.flash('error_msg', req.__('auth.not_authorized', 'You are not authorized to view this page.'));
  res.redirect('/');
};

/**
 * (isAdmin)
 * Protects routes that only admins can access.
 */
exports.isAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.user_type === 'admin') {
    return next();
  }
  req.flash('error_msg', req.__('auth.not_authorized', 'You are not authorized to view this page.'));
  res.redirect('/');
};

/**
 * (checkGlobalVerification)
 * The NEW global middleware to run on EVERY request.
 */
exports.checkGlobalVerification = (req, res, next) => {
    if (req.session.user) {
        const user = req.session.user;
        if (user.user_type === 'landlord') {
            if (user.verification_status === 'pending' || user.verification_status === 'suspended') {
                const allowedPaths = [
                    '/auth/pending-verification',
                    '/auth/logout'
                    // We must also allow language switching
                ];
                
                // Check if the current path starts with an allowed path
                let isAllowed = allowedPaths.some(path => req.path.startsWith(path));
                
                // Allow language route
                if (req.path.startsWith('/language/')) {
                    isAllowed = true;
                }

                if (!isAllowed) {
                    return res.redirect('/auth/pending-verification');
                }
            }
        }
    }
    next();
};