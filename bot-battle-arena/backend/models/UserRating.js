// backend/models/UserRating.js
const db = require('../db/connection');

class UserRating {
  constructor(ratingData) {
    this.id = ratingData.id;
    this.user_id = ratingData.user_id;
    this.game_type = ratingData.game_type;
    this.elo_rating = ratingData.elo_rating;
    this.games_played = ratingData.games_played;
    this.peak_rating = ratingData.peak_rating;
    this.updated_at = ratingData.updated_at;
  }

  // Create or update a user rating
  static async upsert(userId, gameType, eloRating) {
    const query = `
      INSERT INTO user_ratings (user_id, game_type, elo_rating, games_played, peak_rating)
      VALUES ($1, $2, $3, 0, $3)
      ON CONFLICT (user_id, game_type)
      DO UPDATE SET 
        elo_rating = $3,
        games_played = user_ratings.games_played + 1,
        peak_rating = GREATEST(user_ratings.peak_rating, $3),
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    const result = await db.query(query, [userId, gameType, eloRating]);
    return new UserRating(result.rows[0]);
  }

  // Get user's rating
  static async findByUserAndGameType(userId, gameType) {
    const query = 'SELECT * FROM user_ratings WHERE user_id = $1 AND game_type = $2';
    const result = await db.query(query, [userId, gameType]);
    return result.rows[0] ? new UserRating(result.rows[0]) : null;
  }

  // Get leaderboard for a game type
  static async getLeaderboard(gameType = 'chess', limit = 50) {
    const query = `
      SELECT ur.*, u.username
      FROM user_ratings ur
      JOIN users u ON ur.user_id = u.id
      WHERE game_type = $1 AND u.is_active = true
      ORDER BY elo_rating DESC
      LIMIT $2
    `;
    const result = await db.query(query, [gameType, limit]);
    return result.rows.map(row => ({
      id: row.id,
      user_id: row.user_id,
      username: row.username,
      game_type: row.game_type,
      elo_rating: row.elo_rating,
      games_played: row.games_played,
      peak_rating: row.peak_rating,
      updated_at: row.updated_at
    }));
  }

  // Get user's rating history
  static async getUserHistory(userId, gameType = 'chess', limit = 20) {
    const query = `
      SELECT lg.*, u.username
      FROM leaderboards lg
      JOIN users u ON lg.user_id = u.id
      WHERE lg.user_id = $1 AND lg.game_type = $2
      ORDER BY lg.last_updated DESC
      LIMIT $3
    `;
    const result = await db.query(query, [userId, gameType, limit]);
    return result.rows;
  }

  // Update games played count
  static async incrementGameCount(userId, gameType) {
    const query = `
      UPDATE user_ratings 
      SET games_played = games_played + 1, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $1 AND game_type = $2
      RETURNING *
    `;
    const result = await db.query(query, [userId, gameType]);
    return result.rows[0] ? new UserRating(result.rows[0]) : null;
  }
}

module.exports = UserRating;