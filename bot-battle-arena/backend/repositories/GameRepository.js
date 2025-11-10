// backend/repositories/GameRepository.js
const BaseRepository = require('./BaseRepository');
const db = require('../db/connection');

class GameRepository extends BaseRepository {
  constructor() {
    super('additional_games', 'Game');
  }

  // Custom methods for game-specific queries
  async findByGameType(gameType, options = {}) {
    const query = `
      SELECT * FROM additional_games 
      WHERE game_type = $1
      ORDER BY ${options.orderBy || 'created_at'} ${options.orderDirection || 'DESC'}
      ${options.limit ? `LIMIT $2` : ''}
    `;
    
    const params = [gameType];
    if (options.limit) params.push(options.limit);
    
    const result = await db.query(query, params);
    return result.rows;
  }

  // Find games by player ID
  async findByPlayerId(playerId, options = {}) {
    const query = `
      SELECT * FROM additional_games 
      WHERE $1 = ANY(player_ids)
      ORDER BY ${options.orderBy || 'created_at'} ${options.orderDirection || 'DESC'}
      ${options.limit ? `LIMIT $2` : ''}
    `;
    
    const params = [playerId];
    if (options.limit) params.push(options.limit);
    
    const result = await db.query(query, params);
    return result.rows;
  }

  // Update game state
  async updateState(gameId, state) {
    const query = `
      UPDATE additional_games 
      SET game_state = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await db.query(query, [gameId, state]);
    return result.rows[0] || null;
  }

  // Update game result
  async updateResult(gameId, result) {
    const query = `
      UPDATE additional_games 
      SET result_data = $2, status = 'completed', completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    
    const resultRow = await db.query(query, [gameId, result]);
    return resultRow.rows[0] || null;
  }
}

module.exports = new GameRepository();