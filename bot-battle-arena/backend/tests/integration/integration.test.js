// backend/tests/integration/integration.test.js
const request = require('supertest');
const app = require('../../server');
const { Client } = require('pg');

describe('Bot Battle Arena - Full Integration Tests', () => {
  let dbClient;
  let server;

  beforeAll(async () => {
    // Setup test database
    dbClient = new Client({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      user: process.env.DB_USER_TEST || 'postgres',
      password: process.env.DB_PASSWORD_TEST || 'postgres',
      database: process.env.DB_NAME_TEST || 'bot_battle_test'
    });
    
    await dbClient.connect();
    
    // Create test tables
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS test_users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL
      );
      
      CREATE TABLE IF NOT EXISTS test_bots (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES test_users(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        code TEXT NOT NULL,
        language VARCHAR(20) DEFAULT 'javascript'
      );
      
      CREATE TABLE IF NOT EXISTS test_chess_games (
        id SERIAL PRIMARY KEY,
        player1_id INTEGER REFERENCES test_users(id) ON DELETE CASCADE,
        player2_id INTEGER REFERENCES test_users(id) ON DELETE CASCADE,
        winner_id INTEGER REFERENCES test_users(id),
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'draw')),
        fen_position TEXT,
        pgn_moves TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Start test server
    server = app.listen(0); // Use random available port
  });

  afterAll(async () => {
    if (server) {
      server.close();
    }
    if (dbClient) {
      await dbClient.query('DROP SCHEMA IF EXISTS test_users CASCADE;');
      await dbClient.end();
    }
  });

  describe('API Endpoints', () => {
    test('GET /api/health should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);
      
      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('memoryUsage');
    });

    test('GET /api/games should return all available games', async () => {
      const response = await request(app)
        .get('/api/games')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      
      const chessGame = response.body.find(g => g.id === 'chess');
      expect(chessGame).toBeDefined();
      expect(chessGame).toHaveProperty('title', 'Chess Bot Arena');
      expect(chessGame).toHaveProperty('category', 'strategy');
    });

    test('POST /api/bots should create a new bot', async () => {
      const response = await request(app)
        .post('/api/bots')
        .send({
          userId: 1, // Using user ID 1 for tests
          name: 'Test Bot Integration',
          code: 'function move() { return "forward"; }',
          language: 'javascript'
        })
        .expect(201);
      
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Test Bot Integration');
      expect(response.body).toHaveProperty('created_at');
    });

    test('GET /api/challenges should return coding challenges', async () => {
      const response = await request(app)
        .get('/api/challenges')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      if (response.body.length > 0) {
        expect(response.body[0]).toHaveProperty('id');
        expect(response.body[0]).toHaveProperty('title');
        expect(response.body[0]).toHaveProperty('difficulty');
        expect(response.body[0]).toHaveProperty('constraints');
        expect(response.body[0]).toHaveProperty('testCases');
      }
    });

    test('GET /api/challenges/:id should return specific challenge', async () => {
      const response = await request(app)
        .get('/api/challenges/fizz-buzz-golf')
        .expect(200);
      
      expect(response.body.id).toBe('fizz-buzz-golf');
      expect(response.body.title).toBe('Fizz Buzz Golf');
      expect(response.body.constraints).toHaveProperty('maxChars', 100);
    });

    test('POST /api/challenges/:id/submit should validate solutions', async () => {
      const validSolution = `function fizzBuzz(n) {
        const r = [];
        for(let i=1; i<=n; i++) {
          if(i%15===0) r.push('FizzBuzz');
          else if(i%3===0) r.push('Fizz');
          else if(i%5===0) r.push('Buzz');
          else r.push(String(i));
        }
        return r;
      }`;
      
      const response = await request(app)
        .post('/api/challenges/fizz-buzz-golf/submit')
        .send({
          userId: 1,
          code: validSolution
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.charCount).toBeLessThan(101); // Within limit
      expect(response.body.allTestsPassed).toBe(true);
    });

    test('POST /api/challenges/:id/submit should reject lengthy solutions', async () => {
      const invalidSolution = `function fizzBuzzTooLong(n) {
        // This solution uses more than 100 characters with verbose variable names
        const resultArray = [];
        for(let indexCounter = 1; indexCounter <= n; indexCounter++) {
          if(indexCounter % 15 === 0) resultArray.push('FizzBuzz');
          else if(indexCounter % 3 === 0) resultArray.push('Fizz');
          else if(indexCounter % 5 === 0) resultArray.push('Buzz');
          else resultArray.push(String(indexCounter));
        }
        return resultArray;
      }`;
      
      const response = await request(app)
        .post('/api/challenges/fizz-buzz-golf/submit')
        .send({
          userId: 1,
          code: invalidSolution
        })
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('exceeds character limit');
    });
  });

  describe('Chess Game Integration', () => {
    test('POST /api/chess should create a new chess game', async () => {
      const response = await request(app)
        .post('/api/chess')
        .send({
          player1Id: 1,
          player2Id: 2,
          options: {
            timeControl: '10+0'
          }
        })
        .expect(201);
      
      expect(response.body.id).toBeDefined();
      expect(response.body.status).toBe('active');
      expect(response.body.players).toHaveProperty('white');
      expect(response.body.players).toHaveProperty('black');
    });

    test('POST /api/chess/:gameId/move should make a valid move', async () => {
      // First create a game
      const gameResponse = await request(app)
        .post('/api/chess')
        .send({
          player1Id: 1,
          player2Id: 2
        });
      
      const gameId = gameResponse.body.id;
      
      // Then make a move
      const response = await request(app)
        .post(`/api/chess/${gameId}/move`)
        .send({
          playerId: 1,
          from: [1, 4], // e2
          to: [3, 4]    // e4
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.move).toBeDefined();
    });

    test('GET /api/chess/:gameId should return game state', async () => {
      // Create a game first
      const gameResponse = await request(app)
        .post('/api/chess')
        .send({
          player1Id: 1,
          player2Id: 2
        });
      
      const gameId = gameResponse.body.id;
      
      const response = await request(app)
        .get(`/api/chess/${gameId}`)
        .expect(200);
      
      expect(response.body.id).toBe(gameId);
      expect(response.body.status).toBe('active');
      expect(response.body.board).toBeDefined();
    });

    test('GET /api/chess/:gameId/leaderboard should return leaderboard', async () => {
      const response = await request(app)
        .get('/api/chess/leaderboard')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      // Leaderboard might be empty initially but should be an array
    });
  });

  describe('Tournament Integration', () => {
    test('POST /api/tournaments should create a tournament', async () => {
      const response = await request(app)
        .post('/api/tournaments')
        .send({
          name: 'Integration Test Tournament',
          description: 'A tournament for integration testing',
          type: 'single_elimination',
          maxPlayers: 8,
          startDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
          endDate: new Date(Date.now() + 86400000 * 7).toISOString() // Next week
        })
        .expect(201);
      
      expect(response.body.id).toBeDefined();
      expect(response.body.name).toBe('Integration Test Tournament');
      expect(response.body.status).toBe('upcoming');
    });

    test('POST /api/tournaments/:id/register should register a player', async () => {
      // First create a tournament
      const tourneyResponse = await request(app)
        .post('/api/tournaments')
        .send({
          name: 'Test Registration Tournament',
          description: 'For registration testing',
          type: 'single_elimination',
          maxPlayers: 4
        });
      
      const tournamentId = tourneyResponse.body.id;
      
      const response = await request(app)
        .post(`/api/tournaments/${tournamentId}/register`)
        .send({
          userId: 1
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.tournamentId).toBe(tournamentId);
    });
  });

  describe('Additional Games', () => {
    test('GET /api/additional-games should return available game types', async () => {
      const response = await request(app)
        .get('/api/additional-games')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      
      const gameTypes = response.body;
      const hasChess = gameTypes.some(g => g.id === 'chess');
      const hasPuzzle = gameTypes.some(g => g.category === 'puzzle');
      
      expect(hasChess).toBe(true);
      expect(hasPuzzle).toBe(true);
    });

    test('GET /api/additional-games/categories should return game categories', async () => {
      const response = await request(app)
        .get('/api/additional-games/categories')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      
      const hasStrategy = response.body.some(cat => cat.id === 'strategy');
      const hasPuzzle = response.body.some(cat => cat.id === 'puzzle');
      
      expect(hasStrategy).toBe(true);
      expect(hasPuzzle).toBe(true);
    });
  });

  describe('User Endpoints', () => {
    test('GET /api/users/:userId/stats should return user statistics', async () => {
      const response = await request(app)
        .get('/api/users/1/stats')
        .expect(200);
      
      expect(response.body).toHaveProperty('userId', 1);
      expect(response.body).toHaveProperty('totalGames');
      expect(response.body).toHaveProperty('wins');
      expect(response.body).toHaveProperty('losses');
      expect(response.body).toHaveProperty('rating');
    });

    test('GET /api/users/:userId/bots should return user bots', async () => {
      const response = await request(app)
        .get('/api/users/1/bots')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Error Handling', () => {
    test('Invalid challenge submission should return 400', async () => {
      const response = await request(app)
        .post('/api/challenges/nonexistent-challenge/submit')
        .send({
          userId: 1,
          code: 'console.log("test");'
        })
        .expect(404);
      
      expect(response.body.error).toBeDefined();
    });

    test('Invalid move should return 400', async () => {
      // Create a game first
      const gameResponse = await request(app)
        .post('/api/chess')
        .send({
          player1Id: 1,
          player2Id: 2
        });
      
      const gameId = gameResponse.body.id;
      
      const response = await request(app)
        .post(`/api/chess/${gameId}/move`)
        .send({
          playerId: 1,
          from: [0, 0], // Invalid from position for first move
          to: [0, 1]    // Invalid to position
        })
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    test('Non-existent game should return 404', async () => {
      const response = await request(app)
        .get('/api/chess/999999')
        .expect(404);
      
      expect(response.body.error).toBeDefined();
    });
  });
});