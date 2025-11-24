const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protected, isAdmin } = require('../middleware/auth');
// --- IMPORT YOUR MIDDLEWARE ---
const { csrfProtection } = require('../middleware/security');

router.use(protected, isAdmin);

// ... (GET routes are fine)
router.get('/dashboard', adminController.getDashboard);
router.get('/user/:id', adminController.getUserDetails);

// --- ADD csrfProtection to POST route ---
router.post('/user/:id',
    csrfProtection, // <-- ADDED
    adminController.postUpdateStatus
);

module.exports = router;