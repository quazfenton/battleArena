// backend/models/ChessGame.js
const db = require('../db/connection');
const User = require('./User');

class ChessGame {
  constructor(gameData) {
    this.id = gameData.id;
    this.game_uuid = gameData.game_uuid;
    this.player1_id = gameData.player1_id;
    this.player2_id = gameData.player2_id;
    this.winner_id = gameData.winner_id;
    this.status = gameData.status;
    this.result_reason = gameData.result_reason;
    this.fen_position = gameData.fen_position;
    this.pgn_moves = gameData.pgn_moves;
    this.duration_seconds = gameData.duration_seconds;
    this.created_at = gameData.created_at;
    this.completed_at = gameData.completed_at;
    this.elo_change_player1 = gameData.elo_change_player1;
    this.elo_change_player2 = gameData.elo_change_player2;
  }

  // Create a new chess game
  static async create(gameData) {
    const { player1_id, player2_id, fen_position = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' } = gameData;
    const query = `
      INSERT INTO chess_games (player1_id, player2_id, fen_position)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const result = await db.query(query, [player1_id, player2_id, fen_position]);
    return new ChessGame(result.rows[0]);
  }

  // Find game by ID
  static async findById(id) {
    const query = 'SELECT * FROM chess_games WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0] ? new ChessGame(result.rows[0]) : null;
  }

  // Find game by UUID
  static async findByUUID(uuid) {
    const query = 'SELECT * FROM chess_games WHERE game_uuid = $1';
    const result = await db.query(query, [uuid]);
    return result.rows[0] ? new ChessGame(result.rows[0]) : null;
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
    return result.rows.map(row => new ChessGame(row));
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
    return result.rows.map(row => new ChessGame(row));
  }

  // Update game status
  async updateStatus(status, winnerId, resultReason, pgnMoves, durationSeconds) {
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
    const result = await db.query(query, [status, winnerId, resultReason, pgnMoves, durationSeconds, this.id]);
    
    // Update the current instance
    Object.assign(this, result.rows[0]);
    return this;
  }

  // Get opponent for player
  async getOpponent(playerId) {
    const opponentId = this.player1_id === playerId ? this.player2_id : this.player1_id;
    return await User.findById(opponentId);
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

  // Get all moves for game
  async getMoves() {
    const query = `
      SELECT * FROM chess_moves 
      WHERE game_id = $1 
      ORDER BY move_number ASC
    `;
    const result = await db.query(query, [this.id]);
    return result.rows;
  }

  // Get game PGN
  async getPGN() {
    const moves = await this.getMoves();
    let pgn = '';
    let currentMoveNum = 1;
    
    for (let i = 0; i < moves.length; i++) {
      const move = moves[i];
      if (i % 2 === 0) { // White to move
        pgn += `${Math.floor(i/2) + 1}. ${move.from_square}${move.to_square} `;
      } else { // Black to move
        pgn += `${move.from_square}${move.to_square} `;
      }
    }
    
    return pgn.trim();
  }

  // Complete the game and update ratings
  async completeGame(winnerId, resultReason, durationSeconds) {
    // Update game status
    await this.updateStatus('completed', winnerId, resultReason, await this.getPGN(), durationSeconds);
    
    // Calculate and update ratings
    await this.updatePlayerRatings(winnerId);
    
    // Return game result
    return {
      id: this.id,
      winnerId,
      resultReason,
      durationSeconds,
      pgn: await this.getPGN()
    };
  }

  // Update player ratings after game
  async updatePlayerRatings(winnerId) {
    const loserId = winnerId === this.player1_id ? this.player2_id : this.player1_id;
    const winner = await User.findById(winnerId);
    const loser = await User.findById(loserId);
    
    // Get current ratings
    const winnerRatingQuery = 'SELECT elo_rating FROM user_ratings WHERE user_id = $1 AND game_type = $2';
    const loserRatingQuery = 'SELECT elo_rating FROM user_ratings WHERE user_id = $1 AND game_type = $2';
    
    let winnerCurrentRating = 1200;
    let loserCurrentRating = 1200;
    
    try {
      const winnerRatingResult = await db.query(winnerRatingQuery, [winnerId, 'chess']);
      if (winnerRatingResult.rows[0]) {
        winnerCurrentRating = winnerRatingResult.rows[0].elo_rating;
      }
    } catch (e) {
      // Create rating if doesn't exist
      await db.query(
        'INSERT INTO user_ratings (user_id, game_type, elo_rating) VALUES ($1, $2, $3) ON CONFLICT (user_id, game_type) DO NOTHING',
        [winnerId, 'chess', 1200]
      );
    }
    
    try {
      const loserRatingResult = await db.query(loserRatingQuery, [loserId, 'chess']);
      if (loserRatingResult.rows[0]) {
        loserCurrentRating = loserRatingResult.rows[0].elo_rating;
      }
    } catch (e) {
      // Create rating if doesn't exist
      await db.query(
        'INSERT INTO user_ratings (user_id, game_type, elo_rating) VALUES ($1, $2, $3) ON CONFLICT (user_id, game_type) DO NOTHING',
        [loserId, 'chess', 1200]
      );
    }
    
    // Calculate ELO changes (simplified)
    const ratingDiff = winnerCurrentRating - loserCurrentRating;
    const expectedWin = 1 / (1 + Math.pow(10, ratingDiff / 400));
    const kFactor = 32; // Standard K-factor
    
    const winnerEloChange = Math.round(kFactor * (1 - expectedWin));
    const loserEloChange = Math.round(kFactor * (0 - (1 - expectedWin)));
    
    // Update ratings
    await db.query(
      'UPDATE user_ratings SET elo_rating = elo_rating + $1, games_played = games_played + 1 WHERE user_id = $2 AND game_type = $3',
      [winnerEloChange, winnerId, 'chess']
    );
    
    await db.query(
      'UPDATE user_ratings SET elo_rating = elo_rating + $1, games_played = games_played + 1 WHERE user_id = $2 AND game_type = $3',
      [loserEloChange, loserId, 'chess']
    );
    
    // Update chess_games table with rating changes
    await db.query(
      'UPDATE chess_games SET elo_change_player1 = $1, elo_change_player2 = $2 WHERE id = $3',
      [winnerId === this.player1_id ? winnerEloChange : loserEloChange, 
       winnerId === this.player2_id ? winnerEloChange : loserEloChange, 
       this.id]
    );
  }

  // Get game statistics for a user
  static async getUserStats(userId) {
    const query = `
      SELECT 
        COUNT(*) as total_games,
        COUNT(*) FILTER (WHERE winner_id = $1) as wins,
        COUNT(*) FILTER (WHERE 
          (player1_id = $1 OR player2_id = $1) 
          AND winner_id != $1 
          AND winner_id IS NOT NULL
        ) as losses,
        COUNT(*) FILTER (WHERE status = 'draw' AND (player1_id = $1 OR player2_id = $1)) as draws,
        AVG(duration_seconds) as avg_duration
      FROM chess_games
      WHERE player1_id = $1 OR player2_id = $1
    `;
    const result = await db.query(query, [userId]);
    return result.rows[0];
  }
}

module.exports = ChessGame;