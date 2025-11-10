// backend/db/schema.sql

-- Chess Game Arena Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Bots table
CREATE TABLE IF NOT EXISTS bots (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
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

-- Chess Games table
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

-- Chess Moves table (for move-by-move tracking)
CREATE TABLE IF NOT EXISTS chess_moves (
    id SERIAL PRIMARY KEY,
    game_id INTEGER REFERENCES chess_games(id),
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

-- Tournaments table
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

-- Tournament Participants
CREATE TABLE IF NOT EXISTS tournament_participants (
    id SERIAL PRIMARY KEY,
    tournament_id INTEGER REFERENCES tournaments(id),
    user_id INTEGER REFERENCES users(id),
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    seed INTEGER,
    eliminated BOOLEAN DEFAULT FALSE,
    elimination_round INTEGER
);

-- Tournament Matches
CREATE TABLE IF NOT EXISTS tournament_matches (
    id SERIAL PRIMARY KEY,
    tournament_id INTEGER REFERENCES tournaments(id),
    round_number INTEGER NOT NULL,
    player1_id INTEGER REFERENCES users(id),
    player2_id INTEGER REFERENCES users(id),
    winner_id INTEGER REFERENCES users(id),
    game_id INTEGER REFERENCES chess_games(id),
    scheduled_time TIMESTAMP,
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'playing', 'completed', 'postponed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Ratings table
CREATE TABLE IF NOT EXISTS user_ratings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    game_type VARCHAR(20) DEFAULT 'chess' CHECK (game_type IN ('chess', 'chess_blitz', 'chess_rapid')),
    elo_rating INTEGER DEFAULT 1200,
    games_played INTEGER DEFAULT 0,
    peak_rating INTEGER DEFAULT 1200,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leaderboards (computed table)
CREATE TABLE IF NOT EXISTS leaderboards (
    id SERIAL PRIMARY KEY,
    game_type VARCHAR(20) NOT NULL,
    season_id INTEGER DEFAULT 1,
    user_id INTEGER REFERENCES users(id),
    rating INTEGER,
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    draws INTEGER DEFAULT 0,
    total_games INTEGER DEFAULT 0,
    win_rate DECIMAL(5,2),
    rank INTEGER,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_chess_games_status ON chess_games(status, created_at);
CREATE INDEX idx_chess_games_players ON chess_games(player1_id, player2_id);
CREATE INDEX idx_chess_moves_game_id ON chess_moves(game_id);
CREATE INDEX idx_tournaments_status ON tournaments(status, start_date);
CREATE INDEX idx_user_ratings_type ON user_ratings(game_type, elo_rating DESC);
CREATE INDEX idx_leaderboards_type_rank ON leaderboards(game_type, season_id, rank);