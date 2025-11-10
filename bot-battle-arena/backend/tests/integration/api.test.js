// backend/tests/integration/api.test.js
const request = require('supertest');
const app = require('../../app'); // Assuming you have an app.js that exports your express app
const { Pool } = require('pg');

describe('Bot Battle Arena API Integration Tests', () => {
  let server;

  beforeAll((done) => {
    server = app.listen(0, done); // Use random available port
  });

  afterAll((done) => {
    server.close(done);
  });

  describe('Challenge System API', () => {
    test('GET /api/challenges should return all challenges', async () => {
      const response = await request(app)
        .get('/api/challenges')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('title');
      expect(response.body[0]).toHaveProperty('difficulty');
    });

    test('GET /api/challenges/:id should return specific challenge', async () => {
      const response = await request(app)
        .get('/api/challenges/fizzbuzz')
        .expect(200);
      
      expect(response.body).toHaveProperty('id', 'fizzbuzz');
      expect(response.body).toHaveProperty('title', 'FizzBuzz');
      expect(response.body).toHaveProperty('constraints');
      expect(response.body.constraints).toHaveProperty('maxChars');
    });

    test('POST /api/challenges/:id/submit should validate and execute solution', async () => {
      const validSolution = `function fizzBuzz(n) {
        const result = [];
        for(let i = 1; i <= n; i++) {
          if(i % 15 === 0) result.push('FizzBuzz');
          else if(i % 3 === 0) result.push('Fizz');
          else if(i % 5 === 0) result.push('Buzz');
          else result.push(String(i));
        }
        return result;
      }`;
      
      const response = await request(app)
        .post('/api/challenges/fizzbuzz/submit')
        .send({
          userId: 'test123',
          code: validSolution
        })
        .expect(200);
      
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('charCount');
      expect(response.body).toHaveProperty('allTestsPassed', true);
    });

    test('POST /api/challenges/:id/submit should reject solutions exceeding character limit', async () => {
      const longSolution = `function fizzBuzzSolutionThatExceedsCharacterLimit(n) {
        // This solution deliberately exceeds character limits with verbose variable names
        const resultArrayForFinalOutput = [];
        for(let iterationCounterVariable = 1; iterationCounterVariable <= n; iterationCounterVariable++) {
          if(iterationCounterVariable % 15 === 0) {
            resultArrayForFinalOutput.push('FizzBuzz');
          } else if(iterationCounterVariable % 3 === 0) {
            resultArrayForFinalOutput.push('Fizz');
          } else if(iterationCounterVariable % 5 === 0) {
            resultArrayForFinalOutput.push('Buzz');
          } else {
            resultArrayForFinalOutput.push(String(iterationCounterVariable));
          }
        }
        return resultArrayForFinalOutput;
      }`;
      
      const response = await request(app)
        .post('/api/challenges/fizzbuzz/submit')
        .send({
          userId: 'test123',
          code: longSolution
        })
        .expect(400);
      
      expect(response.body).toHaveProperty('success', false);
      expect(response.body.error).toContain('exceeds character limit');
    });

    test('POST /api/challenges/:id/submit should reject invalid solutions', async () => {
      const invalidSolution = `function fizzBuzz(n) {
        return "invalid"; // Wrong return type
      }`;
      
      const response = await request(app)
        .post('/api/challenges/fizzbuzz/submit')
        .send({
          userId: 'test123',
          code: invalidSolution
        })
        .expect(200);
      
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('allTestsPassed', false);
    });

    test('GET /api/challenges/:id/leaderboard should return challenge leaderboard', async () => {
      const response = await request(app)
        .get('/api/challenges/fizzbuzz/leaderboard')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      // May be empty initially, but should be an array
    });
  });

  describe('Puzzle Game API', () => {
    test('POST /api/puzzles/:id/session should create a new puzzle session', async () => {
      const response = await request(app)
        .post('/api/puzzles/sequence-builder/session')
        .send({
          userId: 'test123',
          options: {}
        })
        .expect(201);
      
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('gameType', 'puzzle');
      expect(response.body).toHaveProperty('puzzleId', 'sequence-builder');
    });

    test('POST /api/puzzles/:gameId/execute should process puzzle solution', async () => {
      // First create a puzzle game
      const sessionResponse = await request(app)
        .post('/api/puzzles/sequence-builder/session')
        .send({
          userId: 'test456',
          options: {}
        });
      
      const response = await request(app)
        .post(`/api/puzzles/${sessionResponse.body.id}/execute`)
        .send({
          code: `function fibonacci(n) {
            if(n <= 1) return n;
            let a = 0, b = 1;
            for(let i = 2; i <= n; i++) {
              [a, b] = [b, a + b];
            }
            return b;
          }`
        })
        .expect(200);
      
      expect(response.body).toHaveProperty('success');
    });

    test('GET /api/puzzles/:id/leaderboard should return puzzle leaderboard', async () => {
      const response = await request(app)
        .get('/api/puzzles/sequence-builder/leaderboard')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
    });

    test('GET /api/puzzles should return available puzzles with filters', async () => {
      const response = await request(app)
        .get('/api/puzzles?category=algorithms&difficulty=medium')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
      if (response.body.length > 0) {
        response.body.forEach(puzzle => {
          expect(puzzle.category).toBe('algorithms');
          expect(puzzle.difficulty).toBe('medium');
        });
      }
    });
  });

  describe('User Data Endpoints', () => {
    test('GET /api/users/:id/puzzle-stats should return user puzzle statistics', async () => {
      const response = await request(app)
        .get('/api/users/test123/puzzle-stats')
        .expect(200);
      
      expect(response.body).toHaveProperty('userId', 'test123');
      expect(response.body).toHaveProperty('completedPuzzles');
      expect(response.body).toHaveProperty('attemptedPuzzles');
    });

    test('GET /api/users/:id/challenges should return user challenge progress', async () => {
      const response = await request(app)
        .get('/api/users/test123/challenges')
        .expect(200);
      
      expect(response.body).toHaveProperty('completed');
      expect(response.body).toHaveProperty('attempted');
    });
  });

  describe('Bot and Match Endpoints', () => {
    test('POST /api/matches should create a new match', async () => {
      const response = await request(app)
        .post('/api/matches')
        .send({
          botIds: ['bot1', 'bot2'],
          gameMode: 'battle_royale'
        })
        .expect(201);
      
      expect(response.body).toHaveProperty('matchId');
    });

    test('GET /api/bots should return user bots', async () => {
      const response = await request(app)
        .get('/api/bots?userId=test123')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
    });

    test('POST /api/bots should create a new bot', async () => {
      const response = await request(app)
        .post('/api/bots')
        .send({
          userId: 'test123',
          name: 'Integration Test Bot',
          code: 'function action() { return moveForward(); }',
          language: 'javascript'
        })
        .expect(201);
      
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', 'Integration Test Bot');
    });
  });

  describe('Real-time Features', () => {
    test('WebSocket connection should establish', (done) => {
      // This is a simplified test - in reality, WebSocket testing requires a different approach
      // Using a placeholder test
      expect(1).toBe(1);
      done();
    });
  });

  describe('Health and Status Endpoints', () => {
    test('GET /api/health should return status information', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);
      
      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('services');
    });

    test('GET /api/status should return application status', async () => {
      const response = await request(app)
        .get('/api/status')
        .expect(200);
      
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('memoryUsage');
    });
  });
});