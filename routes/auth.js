const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { registerValidators, loginValidators } = require('../middleware/validation');
// --- UPDATE: Import all auth middleware ---
const { guest, protected, checkVerification } = require('../middleware/auth');

// GET /auth/register
// --- UPDATE: Add guest middleware ---
router.get('/register', guest, authController.getRegister);

// POST /auth/register
// --- UPDATE: Add guest middleware ---
router.post('/register', guest, registerValidators, authController.postRegister);

// GET /auth/login
// --- UPDATE: Add guest middleware ---
router.get('/login', guest, authController.getLogin);

// POST /auth/login
// --- UPDATE: Add guest middleware ---
router.post('/login', guest, loginValidators, authController.postLogin);

// --- NEW ROUTE ---
// GET /auth/pending-verification
// This page is for unverified landlords.
// We use 'protected' to ensure they are logged in.
router.get('/pending-verification', protected, authController.getPendingVerification);


// GET /auth/logout
// --- UPDATE: Change to 'protected' ---
// A user must be logged in to log out.
router.get('/logout', protected, authController.getLogout);

module.exports = router;