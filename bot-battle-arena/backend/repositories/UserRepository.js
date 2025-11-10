// backend/repositories/UserRepository.js
const BaseRepository = require('./BaseRepository');
const db = require('../db/connection');

class UserRepository extends BaseRepository {
  constructor() {
    super('users', 'User');
  }

  // Find user by email
  async findByEmail(email) {
    const query = 'SELECT id, email, username, password_hash, created_at, updated_at, last_login FROM users WHERE email = $1';
    const result = await db.query(query, [email]);
    return result.rows[0] || null;
  }

  // Find user by username
  async findByUsername(username) {
    const query = 'SELECT id, email, username, password_hash, created_at, updated_at, last_login FROM users WHERE username = $1';
    const result = await db.query(query, [username]);
    return result.rows[0] || null;
  }

  // Update user's last login
  async updateLastLogin(userId) {
    const query = `
      UPDATE users 
      SET last_login = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, email, username, created_at, updated_at, last_login
    `;
    
    const result = await db.query(query, [userId]);
    return result.rows[0] || null;
  }

  // Update user profile
  async updateProfile(userId, updates) {
    const allowedUpdates = ['username', 'email'];
    const updatePairs = [];
    const updateValues = [];
    
    Object.entries(updates).forEach(([key, value], index) => {
      if (allowedUpdates.includes(key)) {
        updatePairs.push(`${key} = $${index + 1}`);
        updateValues.push(value);
      }
    });
    
    if (updatePairs.length === 0) {
      throw new Error('No valid fields to update');
    }
    
    updateValues.push(userId);
    
    const query = `
      UPDATE users 
      SET ${updatePairs.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${updateValues.length}
      RETURNING id, email, username, created_at, updated_at, last_login
    `;
    
    const result = await db.query(query, updateValues);
    return result.rows[0] || null;
  }
}

module.exports = new UserRepository();