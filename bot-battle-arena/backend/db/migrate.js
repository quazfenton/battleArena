// backend/db/migrate.js
require('dotenv').config();
const { Client } = require('pg');

const client = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'bot_battle_arena'
});

async function runMigrations() {
  try {
    console.log('Connecting to database...');
    await client.connect();
    
    console.log('Running database migrations...');
    
    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP,
        is_active BOOLEAN DEFAULT TRUE
      );
    `);
    console.log('✓ Created users table');
    
    // Create or replace the trigger function to update updated_at
    await client.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = CURRENT_TIMESTAMP;
          RETURN NEW;
      END;
      $$ language 'plpgsql';
      
      -- Create trigger if it doesn't exist
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.triggers 
          WHERE trigger_name = 'update_users_updated_at' 
          AND event_manipulation = 'UPDATE' 
          AND event_object_table = 'users'
        ) THEN
          CREATE TRIGGER update_users_updated_at 
            BEFORE UPDATE ON users 
            FOR EACH ROW 
            EXECUTE FUNCTION update_updated_at_column();
        END IF;
      END $$;
    `);
    console.log('✓ Created users table with triggers');
    
    // Create bots table
    await client.query(`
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
    console.log('✓ Created bots table');
    
    // Create chess_games table
    await client.query(`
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
    console.log('✓ Created chess_games table');
    
    // Create chess_moves table
    await client.query(`
      CREATE TABLE IF NOT EXISTS chess_moves (
        id SERIAL PRIMARY KEY,
        game_id INTEGER REFERENCES chess_games(id) ON DELETE CASCADE,
        move_number INTEGER NOT NULL,
        player_color VARCHAR(10) NOT NULL CHECK (player_color IN ('white', 'black')),
        from_square VARCHAR(2) NOT NULL, -- e.g., 'e2'
        to_square VARCHAR(2) NOT NULL,   -- e.g., 'e4'
        piece_moved VARCHAR(2) NOT NULL, -- e.g., 'P' for pawn
        captured_piece VARCHAR(2),       -- e.g., 'N' for knight
        promotion VARCHAR(2),            -- e.g., 'Q' for queen promotion
        san_notation VARCHAR(10),        -- Standard Algebraic Notation
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_chess_moves_game ON chess_moves(game_id);
    `);
    console.log('✓ Created chess_moves table');
    
    // Create user_ratings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_ratings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        game_type VARCHAR(20) DEFAULT 'chess' CHECK (game_type IN ('chess', 'chess_blitz', 'chess_rapid', 'maze_solver', 'puzzle', 'capture_the_flag', 'resource_war', 'tower_defense')),
        elo_rating INTEGER DEFAULT 1200,
        games_played INTEGER DEFAULT 0,
        peak_rating INTEGER DEFAULT 1200,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_user_ratings_user_type ON user_ratings(user_id, game_type);
    `);
    console.log('✓ Created user_ratings table');
    
    // Create additional_games table
    await client.query(`
      CREATE TABLE IF NOT EXISTS additional_games (
        id SERIAL PRIMARY KEY,
        game_uuid UUID DEFAULT gen_random_uuid(),
        game_type VARCHAR(50) NOT NULL,
        player_ids INTEGER[],
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'draw', 'resigned', 'timeout')),
        game_mode VARCHAR(30) DEFAULT 'classic' CHECK (game_mode IN ('classic', 'blitz', 'rapid', 'tournament', 'casual')),
        game_config JSONB,
        game_state JSONB,
        result_data JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        duration_seconds INTEGER
      );
    `);
    console.log('✓ Created additional_games table');
    
    // Create puzzle_games table
    await client.query(`
      CREATE TABLE IF NOT EXISTS puzzle_games (
        id SERIAL PRIMARY KEY,
        game_uuid UUID DEFAULT gen_random_uuid(),
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        puzzle_id VARCHAR(50) NOT NULL,
        initial_state JSONB,
        current_state JSONB,
        target_state JSONB,
        moves_made INTEGER DEFAULT 0,
        best_solution_moves INTEGER DEFAULT 0,
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed', 'paused')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        elapsed_time INTEGER,
        user_code TEXT,
        char_count INTEGER,
        result_data JSONB
      );
    `);
    console.log('✓ Created puzzle_games table');
    
    // Create challenge_submissions table
    await client.query(`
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
      CREATE INDEX IF NOT EXISTS idx_challenge_submissions_challenge_user ON challenge_submissions(challenge_id, user_id);
      CREATE INDEX IF NOT EXISTS idx_challenge_submissions_user ON challenge_submissions(user_id);
      CREATE INDEX IF NOT EXISTS idx_challenge_submissions_char_count ON challenge_submissions(char_count);
    `);
    console.log('✓ Created challenge_submissions table');
    
    // Create tournaments table
    await client.query(`
      CREATE TABLE IF NOT EXISTS tournaments (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        start_date TIMESTAMP,
        end_date TIMESTAMP,
        status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'active', 'completed', 'cancelled')),
        type VARCHAR(20) DEFAULT 'single_elimination' CHECK (type IN ('single_elimination', 'double_elimination', 'round_robin', 'swiss')),
        max_players INTEGER,
        entry_fee DECIMAL(10,2) DEFAULT 0.00,
        prize_pool DECIMAL(12,2) DEFAULT 0.00,
        created_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✓ Created tournaments table');
    
    // Create tournament_participants table
    await client.query(`
      CREATE TABLE IF NOT EXISTS tournament_participants (
        id SERIAL PRIMARY KEY,
        tournament_id INTEGER REFERENCES tournaments(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        seed INTEGER,
        eliminated BOOLEAN DEFAULT FALSE,
        elimination_round INTEGER
      );
      CREATE INDEX IF NOT EXISTS idx_tournament_participants_tourn ON tournament_participants(tournament_id);
      CREATE INDEX IF NOT EXISTS idx_tournament_participants_user ON tournament_participants(user_id);
    `);
    console.log('✓ Created tournament_participants table');
    
    // Create tournament_matches table
    await client.query(`
      CREATE TABLE IF NOT EXISTS tournament_matches (
        id SERIAL PRIMARY KEY,
        tournament_id INTEGER REFERENCES tournaments(id) ON DELETE CASCADE,
        round_number INTEGER NOT NULL,
        player1_id INTEGER REFERENCES users(id),
        player2_id INTEGER REFERENCES users(id),
        winner_id INTEGER REFERENCES users(id),
        game_id INTEGER REFERENCES chess_games(id),
        scheduled_time TIMESTAMP,
        status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'playing', 'completed', 'postponed')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✓ Created tournament_matches table');
    
    // Create match_participations table
    await client.query(`
      CREATE TABLE IF NOT EXISTS match_participations (
        id SERIAL PRIMARY KEY,
        match_id INTEGER REFERENCES chess_games(id) ON DELETE CASCADE,
        bot_id INTEGER REFERENCES bots(id) ON DELETE CASCADE,
        player_number INTEGER CHECK (player_number IN (1, 2)),
        result VARCHAR(10) CHECK (result IN ('win', 'loss', 'draw')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_match_participations_match ON match_participations(match_id);
      CREATE INDEX IF NOT EXISTS idx_match_participations_bot ON match_participations(bot_id);
    `);
    console.log('✓ Created match_participations table');
    
    // Create additional_game_moves table
    await client.query(`
      CREATE TABLE IF NOT EXISTS additional_game_moves (
        id SERIAL PRIMARY KEY,
        game_id INTEGER REFERENCES additional_games(id) ON DELETE CASCADE,
        player_id INTEGER REFERENCES users(id),
        move_sequence INTEGER NOT NULL,
        move_data JSONB NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_game_moves_game_id ON additional_game_moves(game_id);
      CREATE INDEX IF NOT EXISTS idx_game_moves_player_id ON additional_game_moves(player_id);
    `);
    console.log('✓ Created additional_game_moves table');
    
    // Create puzzle_solutions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS puzzle_solutions (
        id SERIAL PRIMARY KEY,
        puzzle_id INTEGER REFERENCES puzzle_games(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        code_solution TEXT NOT NULL,
        char_count INTEGER NOT NULL,
        execution_time_ms INTEGER,
        test_results JSONB,
        passed_all_tests BOOLEAN DEFAULT FALSE,
        is_optimal BOOLEAN DEFAULT FALSE,
        submission_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_puzzle_solutions_puzzle ON puzzle_solutions(puzzle_id);
      CREATE INDEX IF NOT EXISTS idx_puzzle_solutions_user ON puzzle_solutions(user_id);
    `);
    console.log('✓ Created puzzle_solutions table');
    
    // Create leaderboards table
    await client.query(`
      CREATE TABLE IF NOT EXISTS leaderboards (
        id SERIAL PRIMARY KEY,
        game_type VARCHAR(50) NOT NULL,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        score INTEGER DEFAULT 0,
        rank INTEGER DEFAULT 0,
        wins INTEGER DEFAULT 0,
        losses INTEGER DEFAULT 0,
        draws INTEGER DEFAULT 0,
        games_played INTEGER DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        season_id INTEGER DEFAULT 1
      );
      CREATE INDEX IF NOT EXISTS idx_leaderboards_game_type ON leaderboards(game_type);
      CREATE INDEX IF NOT EXISTS idx_leaderboards_user_score ON leaderboards(user_id, score DESC);
    `);
    console.log('✓ Created leaderboards table');
    
    console.log('✅ All database migrations completed successfully!');
  } catch (err) {
    console.error('❌ Error during migrations:', err);
    process.exit(1);
  } finally {
    await client.end();
    console.log('Database connection closed.');
  }
}

// Run the migrations if this file is executed directly
if (require.main === module) {
  runMigrations();
}

module.exports = runMigrations;