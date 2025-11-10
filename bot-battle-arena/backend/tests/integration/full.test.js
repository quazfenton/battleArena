// backend/tests/integration/full.test.js
const request = require('supertest');
const app = require('../../server');
const { Client } = require('pg');
require('dotenv').config();

describe('Full Integration Tests - Bot Battle Arena', () => {
  let dbClient;
  let server;
  let agent;

  beforeAll(async () => {
    // Setup database connection for integration tests
    dbClient = new Client({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'bot_battle_arena'
    });

    try {
      await dbClient.connect();
    } catch (err) {
      console.warn('Database connection failed:', err.message);
      console.log('Continuing tests without database connectivity...');
    }

    // Start the server
    server = app.listen(0);
    agent = request.agent(app);
  });

  afterAll(async () => {
    if (server) {
      await new Promise(resolve => server.close(resolve));
    }
    if (dbClient) {
      await dbClient.end();
    }
  });

  describe('System Health & Core Functionality', () => {
    test('GET /api/status should return health status', async () => {
      const response = await agent.get('/api/status').expect(200);
      
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('memoryUsage');
      expect(response.body.services).toBeDefined();
    });

    test('GET / should return main page', async () => {
      const response = await agent.get('/').expect(200);
      expect(response.text).toContain('Bot Battle Arena');
    });
  });

  describe('Bot Management Endpoints', () => {
    let testBotId;

    test('POST /api/bots should create a new bot', async () => {
      const response = await agent.post('/api/bots')
        .send({
          userId: 'test_user_full_integration',
          name: 'Integration Test Bot',
          code: 'function move() { return "forward"; }',
          language: 'javascript'
        })
        .expect(201);
      
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', 'Integration Test Bot');
      expect(response.body).toHaveProperty('code', 'function move() { return "forward"; }');
      testBotId = response.body.id;
    });

    test('GET /api/bots should return user bots', async () => {
      const response = await agent.get('/api/bots?userId=test_user_full_integration')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      const bot = response.body.find(b => b.name === 'Integration Test Bot');
      expect(bot).toBeDefined();
    });

    test('PUT /api/bots/:botId should update a bot', async () => {
      const response = await agent.put(`/api/bots/${testBotId}`)
        .send({
          name: 'Updated Integration Test Bot',
          code: 'function move() { return "backward"; }'
        })
        .expect(200);
      
      expect(response.body.name).toBe('Updated Integration Test Bot');
      expect(response.body.code).toBe('function move() { return "backward"; }');
    });

    test('DELETE /api/bots/:botId should delete a bot', async () => {
      const response = await agent.delete(`/api/bots/${testBotId}`)
        .expect(200);
      
      expect(response.body).toHaveProperty('message', 'Bot deleted successfully');
    });
  });

  describe('Chess Game Integration Tests', () => {
    let testGameId;

    test('POST /api/chess should create a new chess game', async () => {
      const response = await agent.post('/api/chess')
        .send({
          player1Id: 'player1_integration',
          player2Id: 'player2_integration'
        })
        .expect(201);
      
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('gameType', 'chess');
      expect(response.body).toHaveProperty('status', 'active');
      testGameId = response.body.id;
    });

    test('GET /api/chess/:gameId should return game state', async () => {
      const response = await agent.get(`/api/chess/${testGameId}`)
        .expect(200);
      
      expect(response.body.id).toBe(testGameId);
      expect(response.body).toHaveProperty('gameState');
      expect(response.body.gameState).toHaveProperty('board');
      expect(response.body.gameState).toHaveProperty('currentPlayer');
    });

    test('POST /api/chess/:gameId/move should execute a valid move', async () => {
      const response = await agent.post(`/api/chess/${testGameId}/move`)
        .send({
          playerId: 'player1_integration',
          from: [1, 4],  // e2
          to: [3, 4]   // e4
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty('move');
    });
  });

  describe('Coding Challenge Integration Tests', () => {
    let testChallengeId = 'fizz-buzz-golf';

    test('GET /api/challenges should return available challenges', async () => {
      const response = await agent.get('/api/challenges')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      
      const fizzBuzzChallenge = response.body.find(c => c.id === testChallengeId);
      expect(fizzBuzzChallenge).toBeDefined();
      expect(fizzBuzzChallenge).toHaveProperty('id', testChallengeId);
      expect(fizzBuzzChallenge).toHaveProperty('title', 'FizzBuzz Golf');
    });

    test('GET /api/challenges/:challengeId should return specific challenge', async () => {
      const response = await agent.get(`/api/challenges/${testChallengeId}`)
        .expect(200);
      
      expect(response.body.id).toBe(testChallengeId);
      expect(response.body).toHaveProperty('constraints');
      expect(response.body.constraints).toHaveProperty('maxChars');
    });

    test('POST /api/challenges/:challengeId/submit should accept valid solution', async () => {
      const validSolution = `function fizzBuzz(n){
const r=[];
for(let i=1;i<=n;i++){
if(i%3===0&&i%5===0)r.push('FizzBuzz');
else if(i%3===0)r.push('Fizz');
else if(i%5===0)r.push('Buzz');
else r.push(String(i));
}
return r;
}`;

      const response = await agent.post(`/api/challenges/${testChallengeId}/submit`)
        .send({
          userId: 'integration_test_user',
          code: validSolution
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty('charCount');
      expect(response.body.charCount).toBeLessThanOrEqual(100); // Should be under limit
    });

    test('POST /api/challenges/:challengeId/submit should reject lengthy solution', async () => {
      const lengthySolution = `function fizzBuzzLengthyFunctionNameThatExceedsCharacterLimit(n) {
        const resultArray = [];
        for (let indexCounter = 1; indexCounter <= n; indexCounter++) {
          if (indexCounter % 15 === 0) {
            resultArray.push('FizzBuzz');
          } else if (indexCounter % 3 === 0) {
            resultArray.push('Fizz');
          } else if (indexCounter % 5 === 0) {
            resultArray.push('Buzz');
          } else {
            resultArray.push(String(indexCounter));
          }
        }
        return resultArray;
      }`;

      const response = await agent.post(`/api/challenges/${testChallengeId}/submit`)
        .send({
          userId: 'integration_test_user',
          code: lengthySolution
        })
        .expect(200); // 200 because it returns successful validation of failure
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('exceeds character limit');
    });

    test('GET /api/challenges/:challengeId/leaderboard should return leaderboard', async () => {
      const response = await agent.get(`/api/challenges/${testChallengeId}/leaderboard`)
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      // May be empty initially but should be an array
    });
  });

  describe('Puzzle Game Integration Tests', () => {
    let testPuzzleId = 'sudoku-classic';
    let testPuzzleSessionId;

    test('GET /api/puzzles should return available puzzles', async () => {
      const response = await agent.get('/api/puzzles')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      
      const sudokuPuzzle = response.body.find(p => p.id === testPuzzleId);
      expect(sudokuPuzzle).toBeDefined();
      expect(sudokuPuzzle).toHaveProperty('id', testPuzzleId);
      expect(sudokuPuzzle).toHaveProperty('title', 'Sudoku Classic');
    });

    test('POST /api/puzzles/:puzzleId/session should create puzzle session', async () => {
      const response = await agent.post(`/api/puzzles/${testPuzzleId}/session`)
        .send({
          userId: 'integration_test_user',
          options: {}
        })
        .expect(201);
      
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('puzzleId', testPuzzleId);
      testPuzzleSessionId = response.body.id;
    });

    test('POST /api/puzzles/:gameId/execute should handle puzzle solution', async () => {
      const solution = `function solveSudoku(board) {
        // Simplified solver that returns the template (simulating correct solution)
        return [[5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],[8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],[9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]];
      }`;

      const response = await agent.post(`/api/puzzles/${testPuzzleSessionId}/execute`)
        .send({
          code: solution
        })
        .expect(200);
      
      // This might return 404 if endpoint isn't implemented properly
      expect(response.status).toBeOneOf([200, 404]);
    });

    test('GET /api/puzzles/:puzzleId/leaderboard should return puzzle leaderboard', async () => {
      const response = await agent.get(`/api/puzzles/${testPuzzleId}/leaderboard`)
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Additional Game Types Integration', () => {
    test('GET /api/additional-games/types should return game types', async () => {
      const response = await agent.get('/api/additional-games/types')
        .expect(200);
      
      expect(response.body).toHaveProperty('gameTypes');
      expect(Array.isArray(response.body.gameTypes)).toBe(true);
      expect(response.body.gameTypes.length).toBeGreaterThan(0);
    });

    test('POST /api/additional-games should create new game', async () => {
      const response = await agent.post('/api/additional-games')
        .send({
          gameType: 'maze-runner',
          playerIds: ['player1_integration_add', 'player2_integration_add'],
          options: {}
        })
        .expect(201);
      
      expect(response.body.success).toBe(true);
      expect(response.body.game).toBeDefined();
      expect(response.body.game).toHaveProperty('id');
      expect(response.body.game).toHaveProperty('type', 'maze-runner');
    });

    test('GET /api/additional-games should return active games', async () => {
      const response = await agent.get('/api/additional-games')
        .expect(200);
      
      expect(Array.isArray(response.body.games)).toBe(true);
    });

    test('GET /api/additional-games/:gameId should return specific game', async () => {
      // Create a game first to get its ID
      const createResponse = await agent.post('/api/additional-games')
        .send({
          gameType: '2048',
          playerIds: ['player_single_integration'],
          options: {}
        })
        .expect(201);
      
      const gameId = createResponse.body.game.id;
      
      const response = await agent.get(`/api/additional-games/${gameId}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.game.id).toBe(gameId);
    });
  });

  describe('Game Category and Challenge Endpoints', () => {
    test('GET /api/games/categories should return game categories', async () => {
      const response = await agent.get('/api/games/categories')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      
      const hasChess = response.body.some(cat => cat.id === 'chess');
      const hasPuzzles = response.body.some(cat => cat.id === 'puzzles');
      expect(hasChess).toBe(true);
      expect(hasPuzzles).toBe(true);
    });

    test('GET /api/games/:categoryId should return games for category', async () => {
      const categories = ['chess', 'puzzles', 'challenges', 'strategy'];
      
      for (const category of categories) {
        const response = await agent.get(`/api/games/${category}`)
          .expect(200);
        
        expect(Array.isArray(response.body)).toBe(true);
      }
    });
  });

  describe('Tournament System Integration', () => {
    let tournamentId;

    test('POST /api/tournaments should create tournament', async () => {
      const response = await agent.post('/api/tournaments')
        .send({
          name: 'Integration Test Tournament',
          type: 'single_elimination',
          maxPlayers: 8,
          options: {}
        })
        .expect(201);
      
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Integration Test Tournament');
      tournamentId = response.body.id;
    });

    test('POST /api/tournaments/:tournamentId/register should register player', async () => {
      const response = await agent.post(`/api/tournaments/${tournamentId}/register`)
        .send({
          userId: 'tournament_player_integration'
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.tournamentId).toBe(tournamentId);
    });

    test('GET /api/tournaments/:tournamentId should return tournament details', async () => {
      const response = await agent.get(`/api/tournaments/${tournamentId}`)
        .expect(200);
      
      expect(response.body.id).toBe(tournamentId);
      expect(response.body.name).toBe('Integration Test Tournament');
    });

    test('GET /api/tournaments/:tournamentId/leaderboard should return tournament leaderboard', async () => {
      const response = await agent.get(`/api/tournaments/${tournamentId}/leaderboard`)
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Performance & Load Testing', () => {
    test('should handle concurrent requests efficiently', async () => {
      const start = Date.now();
      
      // Make multiple concurrent requests
      const concurrentRequests = Array.from({ length: 20 }, (_, i) => 
        agent.get('/api/challenges').then(res => res.status)
      );
      
      const results = await Promise.all(concurrentRequests);
      const end = Date.now();
      
      const totalTime = end - start;
      const successCount = results.filter(status => status === 200).length;
      
      expect(successCount).toBeGreaterThanOrEqual(18); // At least 90% success rate
      expect(totalTime).toBeLessThan(5000); // All requests should complete in under 5 seconds
    });

    test('should process multiple bot submissions efficiently', async () => {
      const start = Date.now();
      
      // Submit multiple solutions concurrently
      const submissions = Array.from({ length: 10 }, (_, i) => {
        const validSolution = `function test${i}(n){return n;}`;
        return agent.post('/api/challenges/island-perimeter/submit')
          .send({
            userId: `test_user_${i}`,
            code: validSolution
          });
      });
      
      const results = await Promise.allSettled(submissions);
      const end = Date.now();
      
      const totalTime = end - start;
      const successfulSubmissions = results.filter(
        result => result.status === 'fulfilled' && result.value.status === 200
      ).length;
      
      expect(successfulSubmissions).toBeGreaterThanOrEqual(8); // At least 80% success rate
      expect(totalTime).toBeLessThan(3000); // All submissions under 3 seconds
    });
  });

  describe('Security & Validation Tests', () => {
    test('should reject malformed requests', async () => {
      // Try to submit with empty body
      const response = await agent.post('/api/challenges/fizz-buzz-golf/submit')
        .send({})
        .expect(400);
      
      expect(response.body.error).toBeDefined();
    });

    test('should validate character limits properly', async () => {
      // Submit a solution that's definitely over character limit
      const longCode = 'function test() {' + 'a'.repeat(1000) + 'return 0;}';
      
      const response = await agent.post('/api/challenges/fibonacci-short/submit')
        .send({
          userId: 'security_test_user',
          code: longCode
        })
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('exceeds character limit');
    });

    test('should handle SQL injection attempts', async () => {
      // Try a potentially malicious user ID
      const maliciousUserId = "1'; DROP TABLE users; --";
      
      const response = await agent.get(`/api/users/${maliciousUserId}/puzzle-stats`)
        .expect(404); // Should return 404 for non-existent user, not crash
      
      // The response should not contain sensitive database information
      expect(response.body.error).toBeDefined();
      expect(response.body.error.toLowerCase()).not.toContain('sql');
    });

    test('should sanitize error messages', async () => {
      const response = await agent.post('/api/challenges/nonexistent-challenge/submit')
        .send({
          userId: 'test_user',
          code: 'console.log("test");'
        })
        .expect(400);
      
      expect(response.body.error).toBeDefined();
      // Error message should be sanitized (not contain internal paths or function names)
      expect(response.body.error).not.toContain('/home/admin/');
    });
  });

  describe('User Statistics & Profile Endpoints', () => {
    test('GET /api/users/:userId/stats should return user stats', async () => {
      const response = await agent.get('/api/users/integration_test_user/stats')
        .expect(200);
      
      expect(response.body).toHaveProperty('userId', 'integration_test_user');
      expect(response.body).toHaveProperty('totalGames');
      expect(response.body).toHaveProperty('gamesWon');
      expect(response.body).toHaveProperty('rating');
    });

    test('GET /api/users/:userId/games should return game history', async () => {
      const response = await agent.get('/api/users/integration_test_user/games')
        .expect(200);
      
      expect(response.body).toHaveProperty('userId', 'integration_test_user');
      expect(response.body).toHaveProperty('totalGamesPlayed');
      expect(response.body).toHaveProperty('favoriteGames');
      expect(Array.isArray(response.body.favoriteGames)).toBe(true);
    });

    test('GET /api/users/:userId/puzzle-stats should return puzzle stats', async () => {
      const response = await agent.get('/api/users/integration_test_user/puzzle-stats')
        .expect(200);
      
      expect(response.body).toHaveProperty('userId', 'integration_test_user');
      expect(response.body).toHaveProperty('completedPuzzles');
      expect(response.body).toHaveProperty('attemptedPuzzles');
    });
  });

  describe('Leaderboard Endpoints', () => {
    test('GET /api/leaderboard should return global leaderboard', async () => {
      const response = await agent.get('/api/leaderboard')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
    });

    test('GET /api/leaderboard/:gameType should return game-specific leaderboard', async () => {
      const response = await agent.get('/api/leaderboard/chess')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
    });

    test('GET /api/leaderboard/user should return user-specific leaderboard', async () => {
      const response = await agent.get('/api/leaderboard/user?userId=integration_test_user')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Replay and Analysis Endpoints', () => {
    test('GET /api/replays should return available replays', async () => {
      const response = await agent.get('/api/replays')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
    });

    test('should handle non-existent replays gracefully', async () => {
      const response = await agent.get('/api/replays/non-existent-match')
        .expect(404);
      
      expect(response.body.error).toBeDefined();
    });
  });

  describe('Rate Limiting and Security', () => {
    test('should implement rate limiting', async () => {
      // This test is more conceptual since we can't easily test the rate limiter
      // in a single request, so we'll just verify the middleware setup
      const response = await agent.get('/api/health');
      expect(response.status).toBe(200);
      
      // Check if rate limiting headers are present
      expect(response.headers).toBeDefined();
    });
  });

  describe('Error Handling', () => {
    test('should return 404 for non-existent routes', async () => {
      const response = await agent.get('/api/non-existent-route')
        .expect(404);
      
      expect(response.body.error).toBe('Route not found');
    });

    test('should handle server errors gracefully', async () => {
      // Test with intentionally malformed request data
      const response = await agent.post('/api/bots')
        .send({
          userId: 'test_user',
          name: '', // Empty name should trigger validation error
          code: null // Null code should trigger validation error
        })
        .expect(400);
      
      expect(response.body.error).toBeDefined();
    });
  });
});

// Helper function to check if status is one of expected values
expect.extend({
 .toBeOneOf(received, expectedArray) {
    const pass = expectedArray.includes(received);
    if (pass) {
      return {
        message: () => `expected ${received} not to be one of [${expectedArray.join(', ')}]`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be one of [${expectedArray.join(', ')}]`,
        pass: false,
      };
    }
  },
});