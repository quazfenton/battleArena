-- backend/db/migrations/002_puzzle_tables.sql

-- Create table for puzzle games
CREATE TABLE IF NOT EXISTS puzzle_games (
    id SERIAL PRIMARY KEY,
    game_uuid UUID DEFAULT gen_random_uuid(),
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    game_type VARCHAR(50) NOT NULL,
    puzzle_id VARCHAR(50) NOT NULL,
    initial_state JSONB,
    current_state JSONB,
    target_state JSONB,
    moves_made INTEGER DEFAULT 0,
    best_solution_moves INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed', 'paused')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    elapsed_time INTEGER,  -- in seconds
    user_code TEXT,
    char_count INTEGER,
    result_data JSONB -- Additional result information specific to puzzle type
);

-- Create indexes for better performance
CREATE INDEX idx_puzzle_games_user_id ON puzzle_games(user_id);
CREATE INDEX idx_puzzle_games_puzzle_id ON puzzle_games(puzzle_id);
CREATE INDEX idx_puzzle_games_status ON puzzle_games(status);
CREATE INDEX idx_puzzle_games_user_puzzle ON puzzle_games(user_id, puzzle_id);

-- Create table for coding challenges
CREATE TABLE IF NOT EXISTS coding_challenges (
    id SERIAL PRIMARY KEY,
    challenge_id VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    initial_code TEXT,
    constraints JSONB, -- Contains maxChars, allowedFunctions, etc.
    test_cases JSONB, -- Contains test inputs and expected outputs
    api_functions TEXT[], -- Available API functions
    starter_template TEXT,
    solution TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for coding challenges
CREATE INDEX idx_coding_challenges_category ON coding_challenges(category);
CREATE INDEX idx_coding_challenges_difficulty ON coding_challenges(difficulty);

-- Create table for challenge submissions
CREATE TABLE IF NOT EXISTS challenge_submissions (
    id SERIAL PRIMARY KEY,
    challenge_id VARCHAR(50) REFERENCES coding_challenges(challenge_id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    code_submission TEXT NOT NULL,
    char_count INTEGER NOT NULL,
    test_results JSONB, -- Stores results of each test case
    passed_all_tests BOOLEAN DEFAULT FALSE,
    submission_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    execution_time_ms INTEGER
);

-- Create indexes for submissions
CREATE INDEX idx_challenge_submissions_challenge_user ON challenge_submissions(challenge_id, user_id);
CREATE INDEX idx_challenge_submissions_user ON challenge_submissions(user_id);
CREATE INDEX idx_challenge_submissions_passed ON challenge_submissions(passed_all_tests);

-- Create table for additional games
CREATE TABLE IF NOT EXISTS additional_games (
    id SERIAL PRIMARY KEY,
    game_uuid UUID DEFAULT gen_random_uuid(),
    game_type VARCHAR(50) NOT NULL,
    player_ids INTEGER[], -- Array of user IDs
    game_status VARCHAR(20) DEFAULT 'active' CHECK (game_status IN ('active', 'completed', 'draw', 'resigned', 'timeout')),
    game_mode VARCHAR(30) DEFAULT 'classic' CHECK (game_mode IN ('classic', 'blitz', 'rapid', 'tournament', 'casual')),
    game_config JSONB, -- Game-specific configuration
    game_state JSONB,  -- Current game state
    result_data JSONB, -- Final game result information
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    duration_seconds INTEGER
);

-- Create indexes for additional games
CREATE INDEX idx_additional_games_type ON additional_games(game_type);
CREATE INDEX idx_additional_games_status ON additional_games(game_status);
CREATE INDEX idx_additional_games_players ON additional_games USING GIN(player_ids);

-- Create table for game moves (for games that track moves)
CREATE TABLE IF NOT EXISTS game_moves (
    id SERIAL PRIMARY KEY,
    game_id INTEGER REFERENCES additional_games(id) ON DELETE CASCADE,
    player_id INTEGER REFERENCES users(id),
    move_sequence INTEGER NOT NULL, -- Order of the move
    move_data JSONB NOT NULL, -- Contains the specific move information
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for game moves
CREATE INDEX idx_game_moves_game_id ON game_moves(game_id);
CREATE INDEX idx_game_moves_player_id ON game_moves(player_id);