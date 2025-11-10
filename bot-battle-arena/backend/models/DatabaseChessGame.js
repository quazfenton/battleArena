// backend/models/DatabaseChessGame.js
const db = require('../db/connection');
const { v4: uuidv4 } = require('uuid');

class DatabaseChessGame {
  constructor(data) {
    this.id = data.id;
    this.game_uuid = data.game_uuid;
    this.player1_id = data.player1_id;
    this.player2_id = data.player2_id;
    this.winner_id = data.winner_id;
    this.status = data.status || 'active';
    this.result_reason = data.result_reason;
    this.fen_position = data.fen_position;
    this.pgn_moves = data.pgn_moves;
    this.duration_seconds = data.duration_seconds;
    this.created_at = data.created_at;
    this.completed_at = data.completed_at;
    this.elo_change_player1 = data.elo_change_player1;
    this.elo_change_player2 = data.elo_change_player2;
  }

  // Create a new chess game in the database
  static async create(gameData) {
    const { player1_id, player2_id, fen_position = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' } = gameData;
    const game_uuid = uuidv4();
    
    const query = `
      INSERT INTO chess_games (game_uuid, player1_id, player2_id, fen_position)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const result = await db.query(query, [game_uuid, player1_id, player2_id, fen_position]);
    return new DatabaseChessGame(result.rows[0]);
  }

  // Find game by ID
  static async findById(id) {
    const query = 'SELECT * FROM chess_games WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0] ? new DatabaseChessGame(result.rows[0]) : null;
  }

  // Find game by UUID
  static async findByUUID(uuid) {
    const query = 'SELECT * FROM chess_games WHERE game_uuid = $1';
    const result = await db.query(query, [uuid]);
    return result.rows[0] ? new DatabaseChessGame(result.rows[0]) : null;
  }

  // Get active games
  static async getActiveGames(limit = 50) {
    const query = `
      SELECT * FROM chess_games 
      WHERE status = 'active' 
      ORDER BY created_at DESC 
      LIMIT $1
    `;
    const result = await db.query(query, [limit]);
    return result.rows.map(row => new DatabaseChessGame(row));
  }

  // Get games by player
  static async getByPlayer(playerId, limit = 50) {
    const query = `
      SELECT * FROM chess_games 
      WHERE player1_id = $1 OR player2_id = $1
      ORDER BY created_at DESC 
      LIMIT $2
    `;
    const result = await db.query(query, [playerId, limit]);
    return result.rows.map(row => new DatabaseChessGame(row));
  }

  // Update game status
  async updateGameStatus(updateData) {
    const { status, winner_id, result_reason, pgn_moves, duration_seconds } = updateData;
    const query = `
      UPDATE chess_games 
      SET status = $1, 
          winner_id = $2,
          result_reason = $3,
          pgn_moves = $4,
          duration_seconds = $5,
          completed_at = CURRENT_TIMESTAMP
      WHERE id = $6
      RETURNING *
    `;
    
    const result = await db.query(query, [status, winner_id, result_reason, pgn_moves, duration_seconds, this.id]);
    
    // Update the current instance
    Object.assign(this, result.rows[0]);
    return this;
  }

  // Get game moves
  async getMoves() {
    const query = `
      SELECT * FROM chess_moves 
      WHERE game_id = $1 
      ORDER BY move_number ASC
    `;
    const result = await db.query(query, [this.id]);
    return result.rows;
  }

  // Record a move
  async recordMove(moveData) {
    const { move_number, player_color, from_square, to_square, piece_moved, captured_piece, promotion, comment } = moveData;
    const query = `
      INSERT INTO chess_moves (game_id, move_number, player_color, from_square, to_square, piece_moved, captured_piece, promotion, comment)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const result = await db.query(query, [
      this.id, move_number, player_color, from_square, to_square, 
      piece_moved, captured_piece, promotion, comment
    ]);
    
    return result.rows[0];
  }

  // Update player ratings after game
  async updatePlayerRatings(winnerId) {
    const loserId = winnerId === this.player1_id ? this.player2_id : this.player1_id;
    
    // Get current ratings
    const winnerRatingResult = await db.query(
      'SELECT elo_rating FROM user_ratings WHERE user_id = $1 AND game_type = $2',
      [winnerId, 'chess']
    );
    
    const loserRatingResult = await db.query(
      'SELECT elo_rating FROM user_ratings WHERE user_id = $1 AND game_type = $2',
      [loserId, 'chess']
    );
    
    const winnerCurrentRating = winnerRatingResult.rows[0]?.elo_rating || 1200;
    const loserCurrentRating = loserRatingResult.rows[0]?.elo_rating || 1200;
    
    // Calculate ELO changes using simplified formula
    const ratingDiff = winnerCurrentRating - loserCurrentRating;
    const expectedWin = 1 / (1 + Math.pow(10, ratingDiff / 400));
    const kFactor = 32; // Standard K-factor
    
    const winnerEloChange = Math.round(kFactor * (1 - expectedWin));
    const loserEloChange = Math.round(kFactor * (0 - (1 - expectedWin)));
    
    // Update ratings in database
    await db.query(`
      INSERT INTO user_ratings (user_id, game_type, elo_rating, games_played, peak_rating)
      VALUES ($1, $2, $3, 1, GREATEST($3, COALESCE((SELECT elo_rating FROM user_ratings WHERE user_id = $1 AND game_type = $2), 1200)))
      ON CONFLICT (user_id, game_type) 
      DO UPDATE SET 
        elo_rating = user_ratings.elo_rating + $3 - (SELECT COALESCE(elo_rating, 1200) FROM user_ratings WHERE user_id = $1 AND game_type = $2),
        games_played = user_ratings.games_played + 1,
        peak_rating = GREATEST(user_ratings.peak_rating, user_ratings.elo_rating + $3 - (SELECT COALESCE(elo_rating, 1200) FROM user_ratings WHERE user_id = $1 AND game_type = $2))
    `, [winnerId, 'chess', winnerEloChange]);
    
    await db.query(`
      INSERT INTO user_ratings (user_id, game_type, elo_rating, games_played, peak_rating)
      VALUES ($1, $2, $3, 1, GREATEST($3, COALESCE((SELECT elo_rating FROM user_ratings WHERE user_id = $1 AND game_type = $2), 1200)))
      ON CONFLICT (user_id, game_type) 
      DO UPDATE SET 
        elo_rating = user_ratings.elo_rating + $3 - (SELECT COALESCE(elo_rating, 1200) FROM user_ratings WHERE user_id = $1 AND game_type = $2),
        games_played = user_ratings.games_played + 1,
        peak_rating = GREATEST(user_ratings.peak_rating, user_ratings.elo_rating + $3 - (SELECT COALESCE(elo_rating, 1200) FROM user_ratings WHERE user_id = $1 AND game_type = $2))
    `, [loserId, 'chess', loserEloChange]);
    
    // Update the chess_games table with rating changes
    await db.query(`
      UPDATE chess_games 
      SET elo_change_player1 = $1, elo_change_player2 = $2
      WHERE id = $3
    `, [
      this.player1_id === winnerId ? winnerEloChange : loserEloChange, 
      this.player2_id === winnerId ? winnerEloChange : loserEloChange, 
      this.id
    ]);
  }

  // Get player's game stats
  static async getPlayerStats(userId) {
    const query = `
      SELECT 
        COUNT(*) as total_games,
        COUNT(*) FILTER (WHERE winner_id = $1) as wins,
        COUNT(*) FILTER (WHERE (player1_id = $1 OR player2_id = $1) AND winner_id != $1 AND winner_id IS NOT NULL) as losses,
        COUNT(*) FILTER (WHERE status = 'draw' AND (player1_id = $1 OR player2_id = $1)) as draws,
        AVG(duration_seconds) as avg_duration,
        MAX(created_at) as last_game
      FROM chess_games
      WHERE (player1_id = $1 OR player2_id = $1) AND status != 'active'
    `;
    const result = await db.query(query, [userId]);
    return result.rows[0];
  }

  // Get player's rating
  static async getPlayerRating(userId) {
    const query = `
      SELECT elo_rating, games_played, peak_rating
      FROM user_ratings
      WHERE user_id = $1 AND game_type = 'chess'
    `;
    const result = await db.query(query, [userId]);
    return result.rows[0] || { elo_rating: 1200, games_played: 0, peak_rating: 1200 };
  }

  // Get global leaderboard
  static async getGlobalLeaderboard(limit = 50) {
    const query = `
      SELECT 
        u.username,
        ur.elo_rating,
        ur.games_played,
        ur.peak_rating
      FROM user_ratings ur
      JOIN users u ON ur.user_id = u.id
      WHERE ur.game_type = 'chess'
      ORDER BY ur.elo_rating DESC
      LIMIT $1
    `;
    const result = await db.query(query, [limit]);
    return result.rows;
  }

  // Get recent games
  static async getRecentGames(limit = 20) {
    const query = `
      SELECT 
        cg.*,
        u1.username as player1_username,
        u2.username as player2_username,
        uw.username as winner_username
      FROM chess_games cg
      JOIN users u1 ON cg.player1_id = u1.id
      JOIN users u2 ON cg.player2_id = u2.id
      LEFT JOIN users uw ON cg.winner_id = uw.id
      WHERE cg.status = 'completed'
      ORDER BY cg.completed_at DESC
      LIMIT $1
    `;
    const result = await db.query(query, [limit]);
    return result.rows;
  }
}

module.exports = DatabaseChessGame;