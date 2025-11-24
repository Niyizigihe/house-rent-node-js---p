const db = require('../config/database');
const bcrypt = require('bcrypt');

class User {
    static async create(userData) {
        const { first_name, last_name, email, phone, password, user_type } = userData;
        const password_hash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 10);
        
        const [result] = await db.query(
            `INSERT INTO users (first_name, last_name, email, phone, password_hash, user_type) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [first_name, last_name, email, phone, password_hash, user_type]
        );
        
        return result.insertId;
    }

    static async findByEmail(email) {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    }

    static async findById(id) {
        const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
        return rows[0];
    }

    static async verifyPassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    static async update(id, updateData) {
        const fields = Object.keys(updateData);
        const values = Object.values(updateData);
        const setClause = fields.map(field => `${field} = ?`).join(', ');
        
        await db.query(`UPDATE users SET ${setClause} WHERE id = ?`, [...values, id]);
    }

    static async delete(id) {
        await db.query('DELETE FROM users WHERE id = ?', [id]);
    }
}

module.exports = User;
