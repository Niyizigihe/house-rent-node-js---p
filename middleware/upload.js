const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

// Define file size limit (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Save to public/uploads, as in your project structure
        cb(null, 'public/uploads'); 
    },
    filename: (req, file, cb) => {
        // Create a unique filename
        const uniqueSuffix = crypto.randomBytes(16).toString('hex');
        const extension = path.extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${extension}`);
    }
});

// File filter to accept only images
const fileFilter = (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        // Reject file and pass an error
        cb(new Error('Invalid file type. Only JPG, PNG, GIF, or WEBP are allowed.'), false);
    }
};

// Initialize multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: MAX_FILE_SIZE }
});

// Middleware to handle upload errors, especially file size
exports.handleUpload = (req, res, next) => {
    // 'images' is the field name, 10 is the max count
    const processUpload = upload.array('images', 10); 

    processUpload(req, res, (err) => {
        if (err) {
            if (err instanceof multer.MulterError) {
                // A Multer error occurred (e.g., file size limit)
                if (err.code === 'LIMIT_FILE_SIZE') {
                    req.flash('error_msg', req.__('properties.error.file_size', 'Image is too large. Maximum 5MB allowed.'));
                } else {
                    req.flash('error_msg', err.message);
                }
            } else if (err) {
                // An unknown error occurred (e.g., invalid file type)
                req.flash('error_msg', err.message);
            }
            // Redirect back to the form if there's an error
            return res.redirect('/properties/add');
        }
        // Everything went fine, proceed to validation
        next();
    });
};