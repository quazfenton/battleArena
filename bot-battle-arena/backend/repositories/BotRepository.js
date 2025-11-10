// backend/repositories/BotRepository.js
const BaseRepository = require('./BaseRepository');
const db = require('../db/connection');

class BotRepository extends BaseRepository {
  constructor() {
    super('bots', 'Bot');
  }

  // Find bots by user ID
  async findByUserId(userId, options = {}) {
    const query = `
      SELECT * FROM bots 
      WHERE user_id = $1
      ORDER BY ${options.orderBy || 'created_at'} ${options.orderDirection || 'DESC'}
      ${options.limit ? `LIMIT $2` : ''}
    `;
    
    const params = [userId];
    if (options.limit) params.push(options.limit);
    
    const result = await db.query(query, params);
    return result.rows;
  }

  // Find bot by ID and user ID (for ownership verification)
  async findByIdAndUserId(botId, userId) {
    const query = 'SELECT * FROM bots WHERE id = $1 AND user_id = $2';
    const result = await db.query(query, [botId, userId]);
    return result.rows[0] || null;
  }

  // Update bot performance stats
  async updateStats(botId, outcome) {
    let updateFields = '';
    switch(outcome) {
      case 'win':
        updateFields = 'wins = wins + 1';
        break;
      case 'loss':
        updateFields = 'losses = losses + 1';
        break;
      case 'draw':
        updateFields = 'draws = draws + 1';
        break;
      default:
        throw new Error('Invalid outcome for updateStats');
    }

    const query = `
      UPDATE bots 
      SET ${updateFields}, last_run = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await db.query(query, [botId]);
    return result.rows[0];
  }
}

module.exports = new BotRepository();