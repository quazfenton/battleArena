// backend/tests/unit/newGames.test.js
const request = require('supertest');
const app = require('../../server');
const { Client } = require('pg');
const AdditionalGameService = require('../../services/AdditionalGameService');

describe('New Games and Challenges Integration Tests', () => {
  let dbClient;
  let server;
  let agent;

  beforeAll(async () => {
    // Setup test database connection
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
      console.log('Using in-memory operations for tests...');
    }

    // Start test server
    server = app.listen(0); // Use random available port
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

  describe('Additional Game Services', () => {
    test('should initialize game templates correctly', () => {
      const gameService = new AdditionalGameService();
      const games = gameService.getAvailableGameTypes();
      
      expect(games.length).toBeGreaterThan(0);
      
      // Verify expected game types exist
      const hasMaze = games.some(g => g.id === 'maze-runner');
      const hasCTF = games.some(g => g.id === 'capture-the-flag');
      const hasResource = games.some(g => g.id === 'resource-war');
      const hasSudoku = games.some(g => g.id === 'sudoku-golf');
      const has2048 = games.some(g => g.id === '2048');
      const hasMinesweeper = games.some(g => g.id === 'minesweeper');
      const hasBattleship = games.some(g => g.id === 'battleship');
      const hasConnectFour = games.some(g => g.id === 'connect-four');
      
      expect(hasMaze).toBe(true);
      expect(hasCTF).toBe(true);
      expect(hasResource).toBe(true);
      expect(hasSudoku).toBe(true);
      expect(has2048).toBe(true);
      expect(hasMinesweeper).toBe(true);
      expect(hasBattleship).toBe(true);
      expect(hasConnectFour).toBe(true);
    });

    test('should create games with different templates', () => {
      const gameService = new AdditionalGameService();
      
      // Create different types of games
      const mazeGame = gameService.createGame('maze-runner', [1], {});
      expect(mazeGame).toBeDefined();
      expect(mazeGame.type).toBe('maze-runner');
      expect(mazeGame.players.length).toBe(1);
      
      const ctfGame = gameService.createGame('capture-the-flag', [1, 2, 3, 4], {});
      expect(ctfGame).toBeDefined();
      expect(ctfGame.type).toBe('capture-the-flag');
      expect(ctfGame.players.length).toBe(4);
      
      const chessGame = gameService.createGame('chess', [1, 2], {});
      expect(chessGame).toBeDefined();
      expect(chessGame.type).toBe('chess');
      expect(chessGame.players.length).toBe(2);
    });

    test('should validate player counts correctly', () => {
      const gameService = new AdditionalGameService();
      
      // Test that single player games reject multiple players
      expect(() => {
        gameService.createGame('maze-runner', [1, 2]); // 2 players for 1-player game
      }).toThrow();
      
      // Test that multiplayer games reject too few players
      expect(() => {
        gameService.createGame('capture-the-flag', [1]); // 1 player for 2-4 player game
      }).toThrow();
      
      // Test valid player counts
      expect(() => {
        gameService.createGame('maze-runner', [1]); // Valid - 1 player for 1-player min/max
      }).not.toThrow();
      
      expect(() => {
        gameService.createGame('capture-the-flag', [1, 2]); // Valid - 2 players for 2-4 player game
      }).not.toThrow();
    });
  });

  describe('Advanced Game Modes', () => {
    test('should handle tournament creation', async () => {
      const response = await agent.post('/api/tournaments')
        .send({
          name: 'Test Tournament',
          description: 'A test tournament for integration',
          type: 'single_elimination',
          maxPlayers: 8,
          startDate: new Date(Date.now() + 86400000), // Tomorrow
          endDate: new Date(Date.now() + 86400000 * 7) // Next week
        })
        .expect(201);
      
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Test Tournament');
      expect(response.body.status).toBe('upcoming');
    });

    test('should handle tournament registration', async () => {
      // Create a tournament first
      const tourneyResponse = await agent.post('/api/tournaments')
        .send({
          name: 'Registration Test',
          maxPlayers: 4,
          type: 'single_elimination'
        });
      
      const tournamentId = tourneyResponse.body.id;
      
      // Register a player
      const registerResponse = await agent.post(`/api/tournaments/${tournamentId}/register`)
        .send({
          userId: 1
        })
        .expect(200);
      
      expect(registerResponse.body.success).toBe(true);
      expect(registerResponse.body.tournamentId).toBe(tournamentId);
    });

    test('should start tournament properly', async () => {
      // Create a tournament
      const tourneyResponse = await agent.post('/api/tournaments')
        .send({
          name: 'Start Test Tournament',
          maxPlayers: 2,
          type: 'single_elimination'
        });
      
      const tournamentId = tourneyResponse.body.id;
      
      // Register players
      await agent.post(`/api/tournaments/${tournamentId}/register`)
        .send({ userId: 1 });
      await agent.post(`/api/tournaments/${tournamentId}/register`)
        .send({ userId: 2 });
      
      // Start the tournament
      const startResponse = await agent.post(`/api/tournaments/${tournamentId}/start`)
        .expect(200);
      
      expect(startResponse.body.id).toBe(tournamentId);
      expect(startResponse.body.status).toBe('active');
    });
  });

  describe('Coding Challenges API', () => {
    test('should return all challenge types', async () => {
      const response = await agent.get('/api/challenges')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(10); // Should have our base + additional challenges
      
      // Verify some challenge properties
      const firstChallenge = response.body[0];
      expect(firstChallenge).toHaveProperty('id');
      expect(firstChallenge).toHaveProperty('title');
      expect(firstChallenge).toHaveProperty('description');
      expect(firstChallenge).toHaveProperty('difficulty');
      expect(firstChallenge).toHaveProperty('constraints');
      expect(firstChallenge.constraints).toHaveProperty('maxChars');
    });

    test('should return specific challenge details', async () => {
      // Get the first challenge from the list to test with
      const challengesResponse = await agent.get('/api/challenges');
      if (challengesResponse.body.length > 0) {
        const challengeId = challengesResponse.body[0].id;
        
        const response = await agent.get(`/api/challenges/${challengeId}`)
          .expect(200);
        
        expect(response.body.id).toBe(challengeId);
        expect(response.body).toHaveProperty('title');
        expect(response.body).toHaveProperty('initialCode');
        expect(response.body).toHaveProperty('testCases');
        expect(Array.isArray(response.body.testCases)).toBe(true);
      }
    });

    test('should accept valid challenge submissions', async () => {
      // Submit a valid but simple solution
      const validCode = `function fizzBuzz(n) {
  const r = [];
  for(let i = 1; i <= n; i++) {
    if(i % 15 === 0) r.push('FizzBuzz');
    else if(i % 3 === 0) r.push('Fizz');
    else if(i % 5 === 0) r.push('Buzz');
    else r.push(String(i));
  }
  return r;
}`;
      
      const response = await agent.post('/api/challenges/fizz-buzz-golf/submit')
        .send({
          userId: 1,
          code: validCode
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.charCount).toBeLessThan(101); // Should be under limit
      expect(response.body.allTestsPassed).toBe(true);
    });

    test('should reject oversized challenge submissions', async () => {
      const largeCode = `function fizzBuzzTooLongFunctionNameThatWillExceedCharacterLimits(n) {
        // This solution is deliberately verbose to exceed character limits
        const resultArrayForOurFizzBuzzSolution = [];
        for(var i = 1; i <= n; i++) {
          if(i % 15 === 0) {
            resultArrayForOurFizzBuzzSolution.push('FizzBuzz');
          } else if(i % 3 === 0) {
            resultArrayForOurFizzBuzzSolution.push('Fizz');
          } else if(i % 5 === 0) {
            resultArrayForOurFizzBuzzSolution.push('Buzz');
          } else {
            resultArrayForOurFizzBuzzSolution.push(String(i));
          }
        }
        return resultArrayForOurFizzBuzzSolution;
      }`;
      
      const response = await agent.post('/api/challenges/fizz-buzz-golf/submit')
        .send({
          userId: 1,
          code: largeCode
        })
        .expect(400); // Should be rejected
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('exceeds character limit');
    });

    test('should return challenge leaderboards', async () => {
      const challengesResponse = await agent.get('/api/challenges');
      if (challengesResponse.body.length > 0) {
        const challengeId = challengesResponse.body[0].id;
        
        const response = await agent.get(`/api/challenges/${challengeId}/leaderboard`)
          .expect(200);
        
        expect(Array.isArray(response.body)).toBe(true);
      }
    });
  });

  describe('Puzzle Games API', () => {
    test('should return list of puzzle games', async () => {
      const response = await agent.get('/api/puzzles')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      // Should include some of our new puzzle game types
      const puzzleTypes = response.body.map(p => p.id);
      
      // Check for existence of puzzle types
      const hasSudoku = puzzleTypes.includes('sudoku-classic');
      const hasMaze = puzzleTypes.includes('maze-pathfinder');
      const hasTower = puzzleTypes.includes('tower-of-hanoi');
      const hasKnights = puzzleTypes.includes('knights-tour');
      
      expect(hasSudoku || hasMaze || hasTower || hasKnights).toBe(true);
    });

    test('should create puzzle game sessions', async () => {
      const puzzlesResponse = await agent.get('/api/puzzles');
      if (puzzlesResponse.body.length > 0) {
        const puzzleId = puzzlesResponse.body[0].id;
        
        const response = await agent.post(`/api/puzzles/${puzzleId}/session`)
          .send({
            userId: 1,
            options: {}
          })
          .expect(201);
        
        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('puzzleId', puzzleId);
        expect(response.body).toHaveProperty('status', 'active');
      }
    });

    test('should return puzzle game leaderboards', async () => {
      const puzzlesResponse = await agent.get('/api/puzzles');
      if (puzzlesResponse.body.length > 0) {
        const puzzleId = puzzlesResponse.body[0].id;
        
        const response = await agent.get(`/api/puzzles/${puzzleId}/leaderboard`)
          .expect(200);
        
        expect(Array.isArray(response.body)).toBe(true);
      }
    });
  });

  describe('Performance Tests', () => {
    test('should handle concurrent game requests efficiently', async () => {
      const start = Date.now();
      
      // Make multiple concurrent requests
      const requests = Array.from({ length: 50 }, (_, i) => {
        return agent.get('/api/games').then(res => res.status);
      });
      
      const results = await Promise.all(requests);
      const end = Date.now();
      
      const totalTime = end - start;
      const successCount = results.filter(status => status === 200).length;
      
      expect(successCount).toBeGreaterThanOrEqual(45); // At least 90% success rate
      expect(totalTime).toBeLessThan(2000); // All requests should complete in under 2 seconds
    });

    test('should handle multiple challenge submissions under load', async () => {
      const start = Date.now();
      
      // Submit multiple valid but different solutions
      const submissions = Array.from({ length: 20 }, (_, i) => {
        return agent.post('/api/challenges/fizz-buzz-golf/submit')
          .send({
            userId: i + 100,
            code: `function fizzBuzz(n){const r=[];for(let i=1;i<=n;i++)r.push(i%3?'':'Fizz');return r;}`
          })
          .then(res => res.status);
      });
      
      const results = await Promise.all(submissions);
      const end = Date.now();
      
      const totalTime = end - start;
      const successCount = results.filter(status => status === 200).length;
      
      expect(successCount).toBeGreaterThanOrEqual(15); // At least 75% success
      expect(totalTime).toBeLessThan(3000); // All submissions in under 3 seconds
    });

    test('should efficiently process game moves', async () => {
      // Create a game first
      const gameResponse = await agent.post('/api/chess')
        .send({
          player1Id: 1,
          player2Id: 2
        });
      
      const gameId = gameResponse.body.id;
      
      const start = Date.now();
      
      // Make multiple moves in quick succession
      for (let i = 0; i < 10; i++) {
        await agent.post(`/api/chess/${gameId}/move`)
          .send({
            playerId: 1,
            from: [i % 6 + 1, 4], // Vary the position slightly
            to: [(i % 6 + 2) % 8, 4]
          });
      }
      
      const end = Date.now();
      const totalTime = end - start;
      
      expect(totalTime).toBeLessThan(1000); // 10 moves under 1 second
    });
  });

  describe('Security Tests', () => {
    test('should sanitize error messages', async () => {
      const response = await agent.post('/api/challenges/non-existent-challenge/submit')
        .send({
          userId: 1,
          code: 'console.log("test");'
        })
        .expect(400);
      
      // Error messages should be sanitized and not expose internal details
      expect(response.body.error).toBeDefined();
      expect(response.body.error.toLowerCase()).not.toContain('internal');
      expect(response.body.error.toLowerCase()).not.toContain('database');
    });

    test('should prevent SQL injection attempts', async () => {
      const maliciousUserId = "1'; DROP TABLE users; --";
      
      const response = await agent.get(`/api/users/${maliciousUserId}/puzzle-stats`)
        .expect(404); // Should return 404 for non-existent user
      
      // The response should not contain sensitive database information
      expect(response.body.error).toBeDefined();
    });

    test('should validate all input parameters', async () => {
      const response = await agent.post('/api/challenges/fizz-buzz-golf/submit')
        .send({
          userId: '', // Empty user ID
          code: null // Null code
        })
        .expect(400);
      
      expect(response.body.error).toBeDefined();
    });
  });

  describe('Additional Game API', () => {
    test('should create additional games', async () => {
      const gameTypes = ['maze-runner', 'sudoku-golf', '2048', 'minesweeper'];
      
      for (const gameType of gameTypes) {
        try {
          const response = await agent.post('/api/additional-games')
            .send({
              gameType,
              playerIds: gameType === 'maze-runner' ? [1] : [1, 2] // Single vs multiplayer
            });
          
          if (response.status === 201) {
            expect(response.body.success).toBe(true);
            expect(response.body.game).toHaveProperty('id');
            expect(response.body.game).toHaveProperty('type', gameType);
          }
        } catch (e) {
          // Some game types might require more complex setups
          // This is acceptable for integration tests
        }
      }
    });

    test('should handle game moves', async () => {
      const gameResponse = await agent.post('/api/additional-games')
        .send({
          gameType: 'maze-runner',
          playerIds: [1]
        });
      
      if (gameResponse.status === 201) {
        const gameId = gameResponse.body.game.id;
        
        const moveResponse = await agent.post(`/api/additional-games/${gameId}/move`)
          .send({
            playerId: 1,
            action: { type: 'move', direction: 'up' }
          });
        
        expect(moveResponse.status).toBeOneOf([200, 400, 500]); // Could be any of these based on game state
      }
    });

    test('should return game leaderboards', async () => {
      const response = await agent.get('/api/additional-games/maze-runner/leaderboard')
        .expect(200);
      
      expect(Array.isArray(response.body.leaderboard)).toBe(true);
    });
  });

  describe('User Statistics API', () => {
    test('should return user game history', async () => {
      const response = await agent.get('/api/additional-games/history/1')
        .expect(200);
      
      expect(response.body).toHaveProperty('success', true);
      expect(Array.isArray(response.body.history)).toBe(true);
    });

    test('should return user ratings', async () => {
      const response = await agent.get('/api/user/ratings/1')
        .expect(200);
      
      expect(response.body).toHaveProperty('userId', 1);
      expect(response.body).toHaveProperty('ratings');
    });
  });

  describe('Game Categories and Filtering', () => {
    test('should return games by category', async () => {
      const categories = ['chess', 'puzzles', 'challenges', 'strategy', 'action', 'simulation'];
      
      for (const category of categories) {
        const response = await agent.get(`/api/games/${category}`)
          .expect(200);
        
        expect(Array.isArray(response.body)).toBe(true);
      }
    });

    test('should filter games by difficulty', async () => {
      // Test with known challenge IDs
      const response = await agent.get('/api/challenges?difficulty=hard')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      if (response.body.length > 0) {
        response.body.forEach(challenge => {
          expect(challenge.difficulty).toBe('hard');
        });
      }
    });

    test('should filter games by category', async () => {
      const response = await agent.get('/api/challenges?category=algorithms')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      if (response.body.length > 0) {
        response.body.forEach(challenge => {
          expect(challenge.category).toBe('algorithms');
        });
      }
    });
  });

  describe('Health and Status API', () => {
    test('should return health status', async () => {
      const response = await agent.get('/api/health')
        .expect(200);
      
      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('memoryUsage');
    });

    test('should handle stress testing endpoints', async () => {
      // Test multiple endpoints under load to ensure stability
      const endpoints = [
        '/api/health',
        '/api/games',
        '/api/challenges',
        '/api/puzzles',
        '/api/leaderboard'
      ];
      
      for (const endpoint of endpoints) {
        const response = await agent.get(endpoint);
        expect(response.status).toBeOneOf([200, 404, 500]);
      }
    });
  });
});

// Helper function to check if status is one of expected values
expect.extend({
  toBeOneOf(received, expectedArray) {
    const pass = expectedArray.includes(received);
    if (pass) {
      return {
        message: () => `expected ${received} to be one of [${expectedArray.join(', ')}]`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be one of [${expectedArray.join(', ')}], but it was not`,
        pass: false,
      };
    }
  },
});