// backend/services/DatabaseService.js
const { Pool } = require('pg');
const config = require('../config/config');

class DatabaseService {
  constructor() {
    this.pool = new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'bot_battle_arena',
      password: process.env.DB_PASSWORD || 'postgres',
      port: process.env.DB_PORT || 5432,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    // Test database connection
    this.testConnection();
  }

  async testConnection() {
    try {
      await this.pool.query('SELECT NOW()');
      console.log('Database connected successfully');
    } catch (err) {
      console.error('Database connection error:', err);
      throw err;
    }
  }

  // Initialize database tables
  async initializeTables() {
    try {
      // Check if tables exist, if not, create them using the schema
      const schemaSql = require('../db/schema.sql');
      
      // For now we'll create a few essential tables if they don't exist
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          username VARCHAR(50) UNIQUE NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          is_active BOOLEAN DEFAULT TRUE
        );
      `);

      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS bots (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          name VARCHAR(100) NOT NULL,
          code TEXT NOT NULL,
          language VARCHAR(20) DEFAULT 'javascript',
          description TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          last_run TIMESTAMP,
          wins INTEGER DEFAULT 0,
          losses INTEGER DEFAULT 0,
          draws INTEGER DEFAULT 0
        );
      `);

      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS chess_games (
          id SERIAL PRIMARY KEY,
          game_uuid UUID DEFAULT gen_random_uuid(),
          player1_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          player2_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          winner_id INTEGER REFERENCES users(id),
          status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'draw', 'resigned', 'timeout')),
          winner_reason VARCHAR(20) CHECK (winner_reason IN ('checkmate', 'resignation', 'timeout', 'draw_agreement', 'stalemate', '50_move_rule', 'insufficient_material')),
          fen_position TEXT,
          pgn_moves TEXT,
          duration_seconds INTEGER,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          completed_at TIMESTAMP,
          elo_change_player1 INTEGER DEFAULT 0,
          elo_change_player2 INTEGER DEFAULT 0
        );
      `);

      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS challenge_submissions (
          id SERIAL PRIMARY KEY,
          challenge_id VARCHAR(50) NOT NULL,
          user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          code_submission TEXT NOT NULL,
          char_count INTEGER NOT NULL,
          test_results JSONB,
          passed_all_tests BOOLEAN DEFAULT FALSE,
          submission_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          execution_time_ms INTEGER,
          is_best_solution BOOLEAN DEFAULT FALSE
        );
      `);

      console.log('Database tables initialized successfully');
    } catch (error) {
      console.error('Error initializing database tables:', error);
      throw error;
    }
  }

  // Execute a query
  async query(text, params) {
    const start = Date.now();
    try {
      const res = await this.pool.query(text, params);
      const duration = Date.now() - start;
      console.log('Executed query in %d ms', duration);
      return res;
    } catch (error) {
      console.error('Query error:', error);
      throw error;
    }
  }

  // Get user by ID
  async getUserById(userId) {
    const result = await this.query('SELECT * FROM users WHERE id = $1', [userId]);
    return result.rows[0];
  }

  // Get user by username
  async getUserByUsername(username) {
    const result = await this.query('SELECT * FROM users WHERE username = $1', [username]);
    return result.rows[0];
  }

  // Create a new user
  async createUser(userData) {
    const { username, email, password_hash } = userData;
    const result = await this.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING *',
      [username, email, password_hash]
    );
    return result.rows[0];
  }

  // Get all bots for a user
  async getUserBots(userId) {
    const result = await this.query(
      'SELECT * FROM bots WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return result.rows;
  }

  // Get bot by ID
  async getBotById(botId) {
    const result = await this.query('SELECT * FROM bots WHERE id = $1', [botId]);
    return result.rows[0];
  }

  // Create a new bot
  async createBot(botData) {
    const { user_id, name, code, language, description } = botData;
    const result = await this.query(
      'INSERT INTO bots (user_id, name, code, language, description) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [user_id, name, code, language, description]
    );
    return result.rows[0];
  }

  // Update bot
  async updateBot(botId, updates) {
    const allowedUpdates = ['name', 'code', 'language', 'description'];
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
    
    updateValues.push(botId); // ID at the end
    
    const query = `
      UPDATE bots 
      SET ${updatePairs.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${updateValues.length}
      RETURNING *
    `;
    
    const result = await this.query(query, updateValues);
    return result.rows[0];
  }

  // Delete bot
  async deleteBot(botId) {
    const result = await this.query(
      'DELETE FROM bots WHERE id = $1 RETURNING *',
      [botId]
    );
    return result.rows[0];
  }

  // Get chess games for a user
  async getUserChessGames(userId) {
    const result = await this.query(
      'SELECT * FROM chess_games WHERE player1_id = $1 OR player2_id = $1 ORDER BY created_at DESC LIMIT 20',
      [userId]
    );
    return result.rows;
  }

  // Create a new chess game
  async createChessGame(gameData) {
    const { player1_id, player2_id, fen_position = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' } = gameData;
    const result = await this.query(
      'INSERT INTO chess_games (player1_id, player2_id, fen_position) VALUES ($1, $2, $3) RETURNING *',
      [player1_id, player2_id, fen_position]
    );
    return result.rows[0];
  }

  // Update chess game status
  async updateChessGame(gameId, updates) {
    const allowedUpdates = ['status', 'winner_id', 'winner_reason', 'pgn_moves', 'duration_seconds', 'completed_at'];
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
    
    updateValues.push(gameId);
    
    const query = `
      UPDATE chess_games 
      SET ${updatePairs.join(', ')}
      WHERE id = $${updateValues.length}
      RETURNING *
    `;
    
    const result = await this.query(query, updateValues);
    return result.rows[0];
  }

  // Get challenge submissions for a user
  async getUserChallengeSubmissions(userId) {
    const result = await this.query(
      'SELECT * FROM challenge_submissions WHERE user_id = $1 ORDER BY submission_time DESC LIMIT 50',
      [userId]
    );
    return result.rows;
  }

  // Get top submissions for a challenge
  async getChallengeLeaderboard(challengeId, limit = 10) {
    const result = await this.query(
      `SELECT cs.user_id, u.username, cs.char_count, cs.submission_time
       FROM challenge_submissions cs
       JOIN users u ON cs.user_id = u.id
       WHERE cs.challenge_id = $1 AND cs.passed_all_tests = TRUE
       ORDER BY cs.char_count ASC
       LIMIT $2`,
      [challengeId, limit]
    );
    return result.rows;
  }

  // Create a challenge submission
  async createChallengeSubmission(submissionData) {
    const { challenge_id, user_id, code_submission, char_count, test_results, passed_all_tests, execution_time_ms } = submissionData;
    const result = await this.query(
      `INSERT INTO challenge_submissions 
       (challenge_id, user_id, code_submission, char_count, test_results, passed_all_tests, execution_time_ms, is_best_solution)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [challenge_id, user_id, code_submission, char_count, test_results, passed_all_tests, execution_time_ms, false]  // We'll determine best solution separately
    );
    return result.rows[0];
  }

  // Update best solution flag for a challenge
  async updateBestSolutionFlag(challengeId, userId, charCount) {
    // First, remove best solution flag from other submissions by this user for this challenge
    await this.query(
      `UPDATE challenge_submissions 
       SET is_best_solution = FALSE 
       WHERE challenge_id = $1 AND user_id = $2 AND is_best_solution = TRUE`,
      [challengeId, userId]
    );
    
    // Then set the best solution flag for the current submission
    await this.query(
      `UPDATE challenge_submissions 
       SET is_best_solution = TRUE 
       WHERE challenge_id = $1 AND user_id = $2 AND char_count = $3`,
      [challengeId, userId, charCount]
    );
  }
  
  // Close the database pool
  async close() {
    await this.pool.end();
  }
}

module.exports = new DatabaseService();