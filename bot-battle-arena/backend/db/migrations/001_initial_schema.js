// backend/db/migrations/001_initial_schema.js
const { Client } = require('pg');

async function runMigration() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: 'postgres' // Connect to default database first
  });

  try {
    await client.connect();
    
    // Create the database if it doesn't exist
    const dbName = process.env.DB_NAME || 'bot_battle_arena';
    const dbExistsResult = await client.query(
      "SELECT 1 FROM pg_catalog.pg_database WHERE datname = $1", 
      [dbName]
    );
    
    if (dbExistsResult.rowCount === 0) {
      await client.query(`CREATE DATABASE ${dbName}`);
      console.log(`Database ${dbName} created successfully`);
    } else {
      console.log(`Database ${dbName} already exists`);
    }
    
    // Connect to the new database
    const dbClient = new Client({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: dbName
    });
    
    await dbClient.connect();
    
    // Create tables
    // Users table
    await dbClient.query(`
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
    
    // Bots table
    await dbClient.query(`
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
    
    // Chess games table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS chess_games (
        id SERIAL PRIMARY KEY,
        game_uuid UUID DEFAULT gen_random_uuid(),
        player1_id INTEGER NOT NULL REFERENCES users(id),
        player2_id INTEGER NOT NULL REFERENCES users(id),
        winner_id INTEGER REFERENCES users(id),
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'draw', 'resigned', 'timeout')),
        result_reason VARCHAR(20) CHECK (result_reason IN ('checkmate', 'resignation', 'timeout', 'draw_agreement', 'stalemate', '50_move_rule', 'insufficient_material')),
        fen_position TEXT,
        pgn_moves TEXT,
        duration_seconds INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        elo_change_player1 INTEGER DEFAULT 0,
        elo_change_player2 INTEGER DEFAULT 0
      );
    `);
    
    // Chess moves table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS chess_moves (
        id SERIAL PRIMARY KEY,
        game_id INTEGER REFERENCES chess_games(id) ON DELETE CASCADE,
        move_number INTEGER NOT NULL,
        player_color VARCHAR(10) NOT NULL CHECK (player_color IN ('white', 'black')),
        from_square VARCHAR(2) NOT NULL,
        to_square VARCHAR(2) NOT NULL,
        piece_moved VARCHAR(2) NOT NULL,
        captured_piece VARCHAR(2),
        promotion VARCHAR(2),
        comment TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // User ratings table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS user_ratings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        game_type VARCHAR(20) DEFAULT 'chess' CHECK (game_type IN ('chess', 'chess_blitz', 'chess_rapid', 'maze_runner', 'capture_the_flag', 'resource_collector', 'puzzle_solver')),
        elo_rating INTEGER DEFAULT 1200,
        games_played INTEGER DEFAULT 0,
        peak_rating INTEGER DEFAULT 1200,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Additional games table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS additional_games (
        id SERIAL PRIMARY KEY,
        game_uuid UUID DEFAULT gen_random_uuid(),
        game_type VARCHAR(50) NOT NULL,
        player_ids INTEGER[], -- Array of user IDs
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
        game_state JSONB, -- Store serialized game state
        result JSONB, -- Store game results
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        duration_seconds INTEGER
      );
    `);
    
    // Game moves for additional games
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS game_moves (
        id SERIAL PRIMARY KEY,
        game_id INTEGER REFERENCES additional_games(id) ON DELETE CASCADE,
        player_id INTEGER REFERENCES users(id),
        move_data JSONB, -- Store move information as JSON
        move_number INTEGER NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Coding challenges table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS coding_challenges (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        description TEXT NOT NULL,
        initial_code TEXT,
        constraints JSONB, -- Store character limits, allowed functions, etc.
        test_cases JSONB, -- Store test cases as JSON
        category VARCHAR(50),
        difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Challenge submissions table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS challenge_submissions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        challenge_id INTEGER REFERENCES coding_challenges(id) ON DELETE CASCADE,
        code TEXT NOT NULL,
        char_count INTEGER NOT NULL,
        test_results JSONB, -- Store test results as JSON
        passed BOOLEAN DEFAULT FALSE,
        result_info TEXT, -- Additional result information
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Create indexes for better performance
    await dbClient.query(`
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
      CREATE INDEX IF NOT EXISTS idx_chess_games_status ON chess_games(status, created_at);
      CREATE INDEX IF NOT EXISTS idx_chess_games_players ON chess_games(player1_id, player2_id);
      CREATE INDEX IF NOT EXISTS idx_chess_moves_game_id ON chess_moves(game_id);
      CREATE INDEX IF NOT EXISTS idx_user_ratings_user_type ON user_ratings(user_id, game_type);
      CREATE INDEX IF NOT EXISTS idx_additional_games_type_status ON additional_games(game_type, status);
      CREATE INDEX IF NOT EXISTS idx_challenge_submissions_user_challenge ON challenge_submissions(user_id, challenge_id);
    `);
    
    console.log('Migration completed successfully!');
    
    await dbClient.end();
  } catch (err) {
    console.error('Migration failed:', err);
    throw err;
  } finally {
    await client.end();
  }
}

// Only run the migration if this file is executed directly
if (require.main === module) {
  runMigration().catch(console.error);
}

module.exports = runMigration;