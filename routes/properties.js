const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/propertyController');
const { handleUpload } = require('../middleware/upload');
const { validateProperty, validatePropertyEdit, validateStatusUpdate } = require('../middleware/validation');
const { optionalAuth, protected, isLandlord } = require('../middleware/auth');

// ---
// ORDER IS CRITICAL HERE
// Specific routes MUST come before dynamic routes
// ---

// --- Landlord-Only Routes (Specific) ---

// GET /properties/add
router.get('/add', protected, isLandlord, propertyController.getAddProperty);

// GET /properties/my-properties
router.get('/my-properties', protected, isLandlord, propertyController.getMyProperties);

// GET /properties/edit/:id
router.get('/edit/:id', protected, isLandlord, propertyController.getEditProperty);

// --- Public Route (Dynamic) ---
// This MUST be after /add, /my-properties, /edit, etc.
// GET /properties/:id (Property details)
router.get('/:id', optionalAuth, propertyController.getPropertyDetails); // <-- We will create this function next


// --- POST/UPDATE Routes ---

// POST /properties/add
router.post('/add',
    protected,
    isLandlord,
    handleUpload,
    validateProperty,
    propertyController.postAddProperty
);

// POST /properties/edit/:id
router.post('/edit/:id',
    protected,
    isLandlord,
    handleUpload,
    validatePropertyEdit,
    propertyController.postEditProperty
);

// POST /properties/status/:id
router.post('/status/:id',
    protected,
    isLandlord,
    validateStatusUpdate,
    propertyController.postUpdateStatus
);

// POST /properties/delete/:id
router.post('/delete/:id',
    protected,
    isLandlord,
    propertyController.postDeleteProperty
);

module.exports = router;