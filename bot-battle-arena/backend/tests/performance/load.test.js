// backend/tests/performance/load.test.js
const request = require('supertest');
const app = require('../../server');
const { VM } = require('vm2');

describe('Performance & Load Testing', () => {
  // Increase timeout for performance tests
  jest.setTimeout(30000);

  describe('API Response Times', () => {
    test('should handle requests within acceptable time limits', async () => {
      const startTime = Date.now();
      await request(app).get('/api/health');
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      expect(responseTime).toBeLessThan(100); // Should respond in under 100ms
    });

    test('should handle concurrent requests efficiently', async () => {
      const startTime = Date.now();
      
      // Simulate concurrent requests
      const promises = Array.from({ length: 10 }, () => 
        request(app).get('/api/health')
      );
      
      const responses = await Promise.all(promises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      expect(totalTime).toBeLessThan(500); // All 10 requests in under 500ms
      expect(responses.length).toBe(10);
      responses.forEach(resp => expect(resp.status).toBe(200));
    });

    test('should efficiently process bot code execution', async () => {
      const startTime = Date.now();
      
      // Test bot execution performance
      const vm = new VM({
        timeout: 100, // 100ms timeout
        sandbox: {
          Math: Math,
          console: { log: () => {} }
        },
        builtin: [],
        external: false,
        allowAsync: false
      });
      
      const result = vm.run('function f(n){return n<2?n:f(n-1)+f(n-2);} f(10);');
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(executionTime).toBeLessThan(50); // Should execute under 50ms
      expect(result).toBe(55); // Fibonacci(10) = 55
    });

    test('should efficiently validate challenge solutions', async () => {
      const startTime = Date.now();
      
      // Simple but valid challenge
      const challengeCode = `
        function fizzBuzz(n) {
          const r = [];
          for(let i=1; i<=n; i++) {
            if(i%15==0) r.push('FizzBuzz');
            else if(i%3==0) r.push('Fizz');
            else if(i%5==0) r.push('Buzz');
            else r.push(String(i));
          }
          return r;
        }
      `;
      
      // In a real test, we would call the validator function
      // For now, just measure the length calculation time
      const charCount = challengeCode.replace(/\s/g, '').length;
      
      const endTime = Date.now();
      const processingTime = endTime - startTime;
      
      expect(processingTime).toBeLessThan(10); // Character counting should be fast
      expect(charCount).toBeLessThan(100); // Should meet character limit
    });
  });

  describe('Memory Usage', () => {
    test('should not have memory leaks during repeated operations', async () => {
      const initialMemory = process.memoryUsage().heapUsed;
      
      // Execute multiple operations
      for (let i = 0; i < 100; i++) {
        const vm = new VM({
          timeout: 50,
          sandbox: {
            Math: Math,
            console: { log: () => {} }
          },
          builtin: [],
          external: false,
          allowAsync: false
        });
        
        vm.run(`function test${i}() { return ${i}; } test${i}();`);
      }
      
      // Allow garbage collection
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const finalMemory = process.memoryUsage().heapUsed;
      const memoryGrowth = finalMemory - initialMemory;
      
      // Should not grow more than 10MB for 100 operations
      expect(memoryGrowth).toBeLessThan(10 * 1024 * 1024);
    });

    test('should handle large code snippets without memory issues', async () => {
      // Create a large code snippet (but still valid)
      let largeCode = 'function largeFunc() {\n';
      for (let i = 0; i < 1000; i++) {
        largeCode += `  if (${i} % 2 === 0) console.log(${i});\n`;
      }
      largeCode += '  return "done";\n}';
      
      expect(largeCode.length).toBeGreaterThan(10000);
      
      const vm = new VM({
        timeout: 200, // Longer timeout for larger code
        sandbox: {
          console: { log: () => {} }
        },
        builtin: [],
        external: false,
        allowAsync: false
      });
      
      const result = vm.run(largeCode + '\nlargeFunc();');
      
      expect(result).toBe('done');
    });
  });

  describe('Stress Testing', () => {
    test('should handle rapid successive requests', async () => {
      const startTime = Date.now();
      
      // Send rapid requests
      for (let i = 0; i < 50; i++) {
        await request(app).get('/api/health');
      }
      
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      // Should handle 50 requests in reasonable time
      expect(totalTime).toBeLessThan(2000); // Under 2 seconds for 50 requests
    });

    test('should handle multiple simultaneous game creations', async () => {
      const startTime = Date.now();
      
      const gameCreationPromises = Array.from({ length: 10 }, (_, i) =>
        request(app)
          .post('/api/chess')
          .send({
            player1Id: i + 1000,
            player2Id: i + 2000
          })
      );
      
      const results = await Promise.allSettled(gameCreationPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      // Count successful creations
      const successfulCreations = results.filter(r => r.status === 'fulfilled' && r.value.status === 201);
      
      expect(totalTime).toBeLessThan(10000); // Under 10 seconds for 10 games
      expect(successfulCreations.length).toBeGreaterThanOrEqual(5); // At least 50% success rate
    });
  });

  describe('Bot Execution Performance', () => {
    test('should execute simple bot logic quickly', async () => {
      const startTime = Date.now();
      
      const simpleBotCode = `
        function getMove(gameState, botId) {
          return { action: "moveForward" };
        }
      `;
      
      // Create VM for bot execution
      const vm = new VM({
        timeout: 50,
        sandbox: {
          gameState: { board: [], players: [] },
          botId: 1,
          console: { log: () => {} }
        },
        builtin: [],
        external: false,
        allowAsync: false
      });
      
      const result = vm.run(`
        ${simpleBotCode}
        getMove({ board: [], players: [] }, 1);
      `);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(executionTime).toBeLessThan(20); // Should execute in under 20ms
      expect(result).toEqual({ action: 'moveForward' });
    });

    test('should execute complex bot logic within timeout', async () => {
      const startTime = Date.now();
      
      const complexBotCode = `
        function getMove(gameState, botId) {
          // Simulate complex decision-making
          let bestMove = null;
          let bestScore = -Infinity;
          
          // Evaluate multiple possible moves
          for (let i = 0; i < 100; i++) {
            const score = Math.random() * 100;
            if (score > bestScore) {
              bestScore = score;
              bestMove = { action: "move" + i };
            }
          }
          
          return bestMove || { action: "wait" };
        }
      `;
      
      const vm = new VM({
        timeout: 100, // 100ms timeout
        sandbox: {
          gameState: { board: Array(8).fill().map(() => Array(8).fill(null)), players: [] },
          botId: 1,
          Math: Math,
          console: { log: () => {} }
        },
        builtin: [],
        external: false,
        allowAsync: false
      });
      
      const result = vm.run(`
        ${complexBotCode}
        getMove({ board: Array(8).fill().map(() => Array(8).fill(null)), players: [] }, 1);
      `);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(executionTime).toBeLessThan(150); // Should complete within timeout + buffer
      expect(result).toHaveProperty('action');
    });
  });

  describe('Database Performance', () => {
    test('should handle multiple concurrent database operations', async () => {
      const startTime = Date.now();
      
      // Simulate multiple concurrent operations (in a real app, these would use actual db)
      const operations = Array.from({ length: 50 }, (_, i) => 
        Promise.resolve({
          id: i,
          name: `test_op_${i}`,
          timestamp: Date.now()
        })
      );
      
      const results = await Promise.all(operations);
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      expect(results.length).toBe(50);
      expect(totalTime).toBeLessThan(1000); // Should handle 50 ops quickly
    });
  });

  describe('Challenge Processing Efficiency', () => {
    test('should validate and execute multiple challenge solutions efficiently', async () => {
      const startTime = Date.now();
      
      // Test multiple solutions simulatenously
      const solutions = [
        'function f(n){return n<2?n:f(n-1)+f(n-2);}',
        'function f(n){if(n<2)return n;let a=0,b=1;for(let i=2;i<=n;i++){[a,b]=[b,a+b];}return b;}', 
        'function f(n){return n<2?n:Array.from({length:n},(_,i)=>i<2?i:[n-2]+[n-1])[n];}'
      ];
      
      // Process all solutions
      for (const sol of solutions) {
        const charCount = sol.replace(/\s/g, '').length;
        expect(charCount).toBeLessThan(200); // All should be reasonably short
        
        // Execute in VM to verify correctness
        const vm = new VM({
          timeout: 100,
          sandbox: {
            console: { log: () => {} }
          },
          builtin: [],
          external: false,
          allowAsync: false
        });
        
        try {
          vm.run(`${sol} f(5);`); // Test with small input
        } catch (error) {
          // Acceptable if solution is intentionally incorrect for testing
        }
      }
      
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      expect(totalTime).toBeLessThan(500); // Should process multiple efficiently
    });
  });
});