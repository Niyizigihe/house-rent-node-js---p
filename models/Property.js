const db = require('../config/database');

class Property {
    static async create(propertyData) {
        const fields = Object.keys(propertyData);
        const placeholders = fields.map(() => '?').join(', ');
        const values = Object.values(propertyData);
        
        const [result] = await db.query(
            `INSERT INTO properties (${fields.join(', ')}) VALUES (${placeholders})`,
            values
        );
        
        return result.insertId;
    }

    static async findById(id) {
        const [rows] = await db.query(`
            SELECT p.*, u.first_name, u.last_name, u.phone, u.email as landlord_email,
                   (SELECT image_url FROM property_images WHERE property_id = p.id AND is_primary = 1 LIMIT 1) as primary_image
            FROM properties p
            LEFT JOIN users u ON p.landlord_id = u.id
            WHERE p.id = ?
        `, [id]);
        return rows[0];
    }

    static async findAll(filters = {}, limit = 20, offset = 0) {
        let query = `
            SELECT p.*, 
                   (SELECT image_url FROM property_images WHERE property_id = p.id AND is_primary = 1 LIMIT 1) as primary_image
            FROM properties p
            WHERE p.status = 'active'
        `;
        const params = [];

        if (filters.type) {
            query += ' AND p.property_type = ?';
            params.push(filters.type);
        }

        if (filters.district) {
            query += ' AND p.district = ?';
            params.push(filters.district);
        }

        if (filters.min_price) {
            query += ' AND p.price >= ?';
            params.push(filters.min_price);
        }

        if (filters.max_price) {
            query += ' AND p.price <= ?';
            params.push(filters.max_price);
        }

        if (filters.bedrooms) {
            query += ' AND p.bedrooms >= ?';
            params.push(filters.bedrooms);
        }

        if (filters.location) {
            query += ' AND (p.location LIKE ? OR p.district LIKE ?)';
            const searchTerm = `%${filters.location}%`;
            params.push(searchTerm, searchTerm);
        }

        query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [rows] = await db.query(query, params);
        return rows;
    }

    static async countByType() {
        const [rows] = await db.query(`
            SELECT property_type, COUNT(*) as count 
            FROM properties 
            WHERE status = 'active' 
            GROUP BY property_type
        `);
        return rows;
    }

    static async getFeatured(limit = 6) {
        const [rows] = await db.query(`
            SELECT p.*, 
                   (SELECT image_url FROM property_images WHERE property_id = p.id AND is_primary = 1 LIMIT 1) as primary_image
            FROM properties p
            WHERE p.status = 'active'
            ORDER BY p.created_at DESC
            LIMIT ?
        `, [limit]);
        return rows;
    }

    static async update(id, updateData) {
        const fields = Object.keys(updateData);
        const values = Object.values(updateData);
        const setClause = fields.map(field => `${field} = ?`).join(', ');
        
        await db.query(`UPDATE properties SET ${setClause} WHERE id = ?`, [...values, id]);
    }

    static async delete(id) {
        await db.query('DELETE FROM properties WHERE id = ?', [id]);
    }

    static async addImage(propertyId, imageUrl, isPrimary = false) {
        if (isPrimary) {
            await db.query(
                'UPDATE property_images SET is_primary = 0 WHERE property_id = ?',
                [propertyId]
            );
        }
        
        await db.query(
            'INSERT INTO property_images (property_id, image_url, is_primary) VALUES (?, ?, ?)',
            [propertyId, imageUrl, isPrimary]
        );
    }

    static async getImages(propertyId) {
        const [rows] = await db.query(
            'SELECT * FROM property_images WHERE property_id = ? ORDER BY is_primary DESC, created_at ASC',
            [propertyId]
        );
        return rows;
    }
}

module.exports = Property;