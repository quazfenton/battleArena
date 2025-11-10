// backend/tests/unit/databaseService.test.js
const DatabaseService = require('../../services/DatabaseService');
const { Pool } = require('pg');

// Mock the database connection for tests
jest.mock('pg', () => {
  const mPool = {
    query: jest.fn(),
    end: jest.fn()
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('DatabaseService', () => {
  let dbService;
  let mockPool;

  beforeEach(() => {
    dbService = new DatabaseService();
    mockPool = require('pg').Pool.mock.instances[0];
    mockPool.query.mockClear();
  });

  describe('User Operations', () => {
    test('should create a new user', async () => {
      const mockUserData = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        password_hash: 'hashed_password'
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockUserData] });

      const result = await dbService.createUser({
        username: 'testuser',
        email: 'test@example.com',
        password_hash: 'hashed_password'
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING *',
        ['testuser', 'test@example.com', 'hashed_password']
      );

      expect(result.id).toBe(1);
      expect(result.username).toBe('testuser');
    });

    test('should find user by ID', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com'
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockUser] });

      const result = await dbService.getUserById(1);

      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE id = $1',
        [1]
      );

      expect(result.id).toBe(1);
      expect(result.username).toBe('testuser');
    });

    test('should find user by username', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com'
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockUser] });

      const result = await dbService.getUserByUsername('testuser');

      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE username = $1',
        ['testuser']
      );

      expect(result.username).toBe('testuser');
    });
  });

  describe('Bot Operations', () => {
    test('should create a new bot', async () => {
      const mockBot = {
        id: 1,
        user_id: 1,
        name: 'Test Bot',
        code: 'console.log("Hello");',
        language: 'javascript'
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockBot] });

      const result = await dbService.createBot({
        user_id: 1,
        name: 'Test Bot',
        code: 'console.log("Hello");',
        language: 'javascript'
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO bots (user_id, name, code, language, description) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [1, 'Test Bot', 'console.log("Hello");', 'javascript', undefined]
      );

      expect(result.name).toBe('Test Bot');
      expect(result.code).toBe('console.log("Hello");');
    });

    test('should get user\'s bots', async () => {
      const mockBots = [
        { id: 1, name: 'Bot 1', user_id: 1 },
        { id: 2, name: 'Bot 2', user_id: 1 }
      ];

      mockPool.query.mockResolvedValueOnce({ rows: mockBots });

      const result = await dbService.getUserBots(1);

      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM bots WHERE user_id = $1 ORDER BY created_at DESC',
        [1]
      );

      expect(result.length).toBe(2);
      expect(result[0].id).toBe(1);
    });

    test('should update bot', async () => {
      const mockUpdatedBot = {
        id: 1,
        name: 'Updated Bot',
        code: 'console.log("Updated");',
        updated_at: new Date()
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockUpdatedBot] });

      const result = await dbService.updateBot(1, {
        name: 'Updated Bot',
        code: 'console.log("Updated");'
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE bots SET'),
        expect.arrayContaining(['Updated Bot', 'console.log("Updated");', 1])
      );

      expect(result.name).toBe('Updated Bot');
    });
  });

  describe('Chess Game Operations', () => {
    test('should create a new chess game', async () => {
      const mockGame = {
        id: 1,
        player1_id: 1,
        player2_id: 2,
        status: 'active',
        fen_position: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockGame] });

      const result = await dbService.createChessGame({
        player1_id: 1,
        player2_id: 2
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO chess_games (player1_id, player2_id, fen_position) VALUES ($1, $2, $3) RETURNING *',
        [1, 2, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1']
      );

      expect(result.player1_id).toBe(1);
      expect(result.player2_id).toBe(2);
    });

    test('should update chess game status', async () => {
      const mockUpdatedGame = {
        id: 1,
        status: 'completed',
        winner_id: 1,
        completed_at: new Date()
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockUpdatedGame] });

      const result = await dbService.updateChessGame(1, {
        status: 'completed',
        winner_id: 1,
        completed_at: new Date()
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE chess_games SET'),
        expect.arrayContaining(['completed', 1, expect.any(Date), 1])
      );

      expect(result.status).toBe('completed');
      expect(result.winner_id).toBe(1);
    });

    test('should get user\'s chess games', async () => {
      const mockGames = [
        { id: 1, player1_id: 1, player2_id: 2, status: 'completed' },
        { id: 2, player1_id: 3, player2_id: 1, status: 'active' }
      ];

      mockPool.query.mockResolvedValueOnce({ rows: mockGames });

      const result = await dbService.getUserChessGames(1);

      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM chess_games WHERE player1_id = $1 OR player2_id = $1 ORDER BY created_at DESC LIMIT 20',
        [1]
      );

      expect(result.length).toBe(2);
      expect(result.some(g => g.player1_id === 1 || g.player2_id === 1)).toBe(true);
    });
  });

  describe('Challenge Operations', () => {
    test('should create a challenge submission', async () => {
      const mockSubmission = {
        id: 1,
        challenge_id: 'fizz-buzz-golf',
        user_id: 1,
        code_submission: 'function fizz() { return "test"; }',
        char_count: 40,
        passed_all_tests: true
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockSubmission] });

      const result = await dbService.createChallengeSubmission({
        challenge_id: 'fizz-buzz-golf',
        user_id: 1,
        code_submission: 'function fizz() { return "test"; }',
        char_count: 40,
        test_results: [],
        passed_all_tests: true,
        execution_time_ms: 50
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO challenge_submissions'),
        expect.arrayContaining(['fizz-buzz-golf', 1])
      );

      expect(result.challenge_id).toBe('fizz-buzz-golf');
      expect(result.user_id).toBe(1);
      expect(result.passed_all_tests).toBe(true);
    });

    test('should get user\'s challenge submissions', async () => {
      const mockSubmissions = [
        { id: 1, challenge_id: 'fizz-buzz', user_id: 1, char_count: 30 },
        { id: 2, challenge_id: 'palindrome', user_id: 1, char_count: 25 }
      ];

      mockPool.query.mockResolvedValueOnce({ rows: mockSubmissions });

      const result = await dbService.getUserChallengeSubmissions(1);

      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM challenge_submissions WHERE user_id = $1 ORDER BY submission_time DESC LIMIT 50',
        [1]
      );

      expect(result.length).toBe(2);
      expect(result[0].user_id).toBe(1);
    });

    test('should get challenge leaderboard', async () => {
      const mockLeaderboard = [
        { user_id: 1, username: 'user1', char_count: 55, submission_time: new Date() },
        { user_id: 2, username: 'user2', char_count: 65, submission_time: new Date() }
      ];

      mockPool.query.mockResolvedValueOnce({ rows: mockLeaderboard });

      const result = await dbService.getChallengeLeaderboard('fizz-buzz-golf', 10);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT cs.user_id, u.username, cs.char_count, cs.submission_time'),
        ['fizz-buzz-golf', 10]
      );

      expect(result.length).toBe(2);
      expect(result[0].char_count).toBe(55); // Lowest char count first (best solution)
    });
  });

  describe('Puzzle Game Operations', () => {
    test('should create a puzzle game session', async () => {
      const mockPuzzleGame = {
        id: 1,
        user_id: 1,
        puzzle_id: 'sudoku-easy',
        status: 'active',
        moves_made: 0
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockPuzzleGame] });

      const result = await dbService.createPuzzleGame({
        user_id: 1,
        puzzle_id: 'sudoku-easy',
        initial_state: { board: [], moves: [] },
        current_state: { board: [], moves: [] },
        target_state: { board: [], solved: true }
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO puzzle_games'),
        expect.arrayContaining([1, 'sudoku-easy'])
      );

      expect(result.user_id).toBe(1);
      expect(result.puzzle_id).toBe('sudoku-easy');
    });

    test('should update puzzle game status', async () => {
      const mockUpdatedGame = {
        id: 1,
        status: 'completed',
        moves_made: 15,
        completed_at: new Date()
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockUpdatedGame] });

      const result = await dbService.updatePuzzleGame(1, {
        status: 'completed',
        moves_made: 15,
        completed_at: new Date()
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE puzzle_games SET'),
        expect.arrayContaining(['completed', 15, expect.any(Date), 1])
      );

      expect(result.status).toBe('completed');
      expect(result.moves_made).toBe(15);
    });

    test('should get user\'s puzzle games', async () => {
      const mockPuzzleGames = [
        { id: 1, user_id: 1, puzzle_id: 'sudoku-medium', status: 'completed' },
        { id: 2, user_id: 1, puzzle_id: 'maze-challenge', status: 'active' }
      ];

      mockPool.query.mockResolvedValueOnce({ rows: mockPuzzleGames });

      const result = await dbService.getUserPuzzleGames(1);

      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM puzzle_games WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
        [1]
      );

      expect(result.length).toBe(2);
      expect(result.every(pg => pg.user_id === 1)).toBe(true);
    });
  });

  describe('Rating Operations', () => {
    test('should get user rating', async () => {
      const mockRating = {
        user_id: 1,
        game_type: 'chess',
        elo_rating: 1400,
        games_played: 12,
        peak_rating: 1420
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockRating] });

      const result = await dbService.getUserRating(1, 'chess');

      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM user_ratings WHERE user_id = $1 AND game_type = $2',
        [1, 'chess']
      );

      expect(result.elo_rating).toBe(1400);
      expect(result.games_played).toBe(12);
    });

    test('should return default rating for new user', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const result = await dbService.getUserRating(999, 'chess');

      expect(result.user_id).toBe(999);
      expect(result.game_type).toBe('chess');
      expect(result.elo_rating).toBe(1200); // Default rating
      expect(result.games_played).toBe(0);
    });

    test('should update user rating', async () => {
      const mockRating = {
        id: 1,
        user_id: 1,
        game_type: 'chess',
        elo_rating: 1450,
        games_played: 13,
        peak_rating: 1450,
        updated_at: new Date()
      };

      mockPool.query.mockResolvedValueOnce({ rows: [mockRating] });

      const result = await dbService.updateUserRating(1, 'chess', 1450);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO user_ratings'),
        [1, 'chess', 1450]
      );

      expect(result.elo_rating).toBe(1450);
      expect(result.peak_rating).toBe(1450);
    });
  });

  describe('Error Handling', () => {
    test('should handle database query errors', async () => {
      mockPool.query.mockRejectedValueOnce(new Error('Database connection failed'));

      await expect(dbService.getUserById(1)).rejects.toThrow('Database connection failed');
    });

    test('should handle invalid field updates', async () => {
      await expect(dbService.updateBot(1, { invalid_field: 'value' })).rejects.toThrow('No valid fields to update');
    });

    test('should handle invalid game updates', async () => {
      await expect(dbService.updateChessGame(1, { invalid_field: 'value' })).rejects.toThrow('No valid fields to update');
    });
  });

  describe('Performance Tests', () => {
    test('should handle concurrent database operations', async () => {
      // Mock successful queries for all operations
      mockPool.query.mockImplementation((query, params) => {
        // Simulate different query results based on the query type
        if (query.includes('INSERT INTO users')) {
          return Promise.resolve({ rows: [{ id: 1, username: `user${params[0]}`, email: `user${params[0]}@example.com` }] });
        } else if (query.includes('SELECT * FROM users')) {
          return Promise.resolve({ rows: [{ id: 1, username: 'testuser', email: 'test@example.com' }] });
        } else {
          return Promise.resolve({ rows: [] }); // Default case
        }
      });

      // Execute multiple operations concurrently
      const operations = Array.from({ length: 10 }, (_, i) => 
        dbService.createUser({
          username: `test_user_${i}`,
          email: `test${i}@example.com`,
          password_hash: 'test_password_hash'
        })
      );
      
      const results = await Promise.all(operations);
      
      expect(results.length).toBe(10);
      results.forEach(result => {
        expect(result).toHaveProperty('id');
        expect(result).toHaveProperty('username');
      });
    });

    test('should perform efficiently with multiple games queries', async () => {
      // Mock multiple game records
      const mockGames = Array(20).fill(0).map((_, i) => ({
        id: i + 1,
        player1_id: 1,
        player2_id: i + 2,
        status: 'completed',
        created_at: new Date()
      }));

      mockPool.query.mockResolvedValue({ rows: mockGames });

      const startTime = Date.now();
      const result = await dbService.getUserChessGames(1);
      const endTime = Date.now();

      expect(result.length).toBe(20);
      expect(endTime - startTime).toBeLessThan(100); // Should complete quickly
    });
  });

  describe('Security Tests', () => {
    test('should prevent SQL injection', async () => {
      await expect(dbService.getUserById("1; DROP TABLE users; --")).rejects.toThrow();
    });

    test('should sanitize user inputs', async () => {
      // Test with potentially malicious input
      const sanitizedInput = "test'; DROP TABLE users; --";
      
      // This should not execute the DROP command due to parameterized queries
      mockPool.query.mockResolvedValueOnce({ rows: [] });
      
      await dbService.getUserByUsername(sanitizedInput);
      
      // The malicious part should not be interpreted as SQL
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE username = $1',
        [sanitizedInput]
      );
    });
  });
});

// Test the singleton instance
describe('DatabaseService Singleton', () => {
  test('should return the same instance', () => {
    const instance1 = require('../../services/DatabaseService');
    const instance2 = require('../../services/DatabaseService');
    
    expect(instance1).toBe(instance2);
  });
});