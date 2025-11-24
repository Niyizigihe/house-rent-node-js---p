const { pool } = require('../config/database');

// Initialize database tables
const initializeDatabase = async () => {
    try {
        // Users table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT PRIMARY KEY AUTO_INCREMENT,
                first_name VARCHAR(100) NOT NULL,
                last_name VARCHAR(100) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                phone VARCHAR(20) NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                user_type ENUM('tenant', 'landlord', 'admin') DEFAULT 'tenant',
                is_verified BOOLEAN DEFAULT FALSE,
                id_document VARCHAR(255),
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_email (email),
                INDEX idx_user_type (user_type)
            )
        `);

        // Properties table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS properties (
                id INT PRIMARY KEY AUTO_INCREMENT,
                landlord_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                property_type ENUM('single_room', 'ghetto', 'apartment', 'house', 'commercial') NOT NULL,
                price DECIMAL(12,2) NOT NULL,
                currency ENUM('RWF', 'USD') DEFAULT 'RWF',
                period ENUM('daily', 'weekly', 'monthly', 'yearly') DEFAULT 'monthly',
                location VARCHAR(255) NOT NULL,
                district VARCHAR(100) NOT NULL,
                sector VARCHAR(100),
                cell VARCHAR(100),
                latitude DECIMAL(10,8),
                longitude DECIMAL(11,8),
                bedrooms INT,
                bathrooms INT,
                area_sqft INT,
                is_furnished BOOLEAN DEFAULT FALSE,
                has_kitchen BOOLEAN DEFAULT FALSE,
                has_bathroom BOOLEAN DEFAULT FALSE,
                has_internet BOOLEAN DEFAULT FALSE,
                has_water BOOLEAN DEFAULT FALSE,
                has_electricity BOOLEAN DEFAULT FALSE,
                has_parking BOOLEAN DEFAULT FALSE,
                has_security BOOLEAN DEFAULT FALSE,
                proximity_university VARCHAR(100),
                proximity_school VARCHAR(100),
                proximity_hospital VARCHAR(100),
                proximity_market VARCHAR(100),
                status ENUM('active', 'inactive', 'rented', 'pending') DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (landlord_id) REFERENCES users(id) ON DELETE CASCADE,
                INDEX idx_property_type (property_type),
                INDEX idx_district (district),
                INDEX idx_price (price),
                INDEX idx_status (status),
                FULLTEXT(title, description, location)
            )
        `);

        // Property images table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS property_images (
                id INT PRIMARY KEY AUTO_INCREMENT,
                property_id INT NOT NULL,
                image_url VARCHAR(255) NOT NULL,
                is_primary BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
                INDEX idx_property_id (property_id)
            )
        `);

        // Insert default admin user
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('admin123', 12);
        
        await pool.execute(`
            INSERT IGNORE INTO users (first_name, last_name, email, phone, password_hash, user_type, is_verified) 
            VALUES (?, ?, ?, ?, ?, 'admin', TRUE)
        `, ['System', 'Admin', 'admin@rwandahouserent.com', '+250788000000', hashedPassword]);

        console.log('✅ Database tables initialized successfully');

    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        throw error;
    }
};

module.exports = { initializeDatabase };