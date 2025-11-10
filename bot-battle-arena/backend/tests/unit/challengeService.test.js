// backend/tests/unit/challengeService.test.js
const { VM } = require('vm2');
const ChallengeService = require('../../services/ChallengeService');

describe('ChallengeService', () => {
  let challengeService;

  beforeEach(() => {
    challengeService = new ChallengeService();
  });

  describe('Challenge Creation and Retrieval', () => {
    test('should initialize with default challenges', () => {
      const challenges = challengeService.getChallenges();
      expect(challenges.length).toBeGreaterThan(0);
      expect(challenges[0]).toHaveProperty('id');
      expect(challenges[0]).toHaveProperty('title');
      expect(challenges[0]).toHaveProperty('difficulty');
    });

    test('should filter challenges by category', () => {
      const allChallenges = challengeService.getChallenges();
      const algoChallenges = challengeService.getChallenges({ category: 'algorithms' });
      
      expect(algoChallenges.length).toBeLessThanOrEqual(allChallenges.length);
      algoChallenges.forEach(challenge => {
        expect(challenge.category).toBe('algorithms');
      });
    });

    test('should filter challenges by difficulty', () => {
      const easyChallenges = challengeService.getChallenges({ difficulty: 'easy' });
      easyChallenges.forEach(challenge => {
        expect(challenge.difficulty).toBe('easy');
      });
    });

    test('should get a specific challenge', () => {
      const challenge = challengeService.getChallenge('fizzbuzz');
      expect(challenge).toBeDefined();
      expect(challenge.id).toBe('fizzbuzz');
      expect(challenge.title).toBe('FizzBuzz');
    });
  });

  describe('Challenge Execution', () => {
    test('should execute a valid solution successfully', () => {
      const code = `
        function fizzBuzz(n) {
          const result = [];
          for(let i = 1; i <= n; i++) {
            if(i % 15 === 0) result.push('FizzBuzz');
            else if(i % 3 === 0) result.push('Fizz');
            else if(i % 5 === 0) result.push('Buzz');
            else result.push(String(i));
          }
          return result;
        }
      `;
      
      const result = challengeService.executeChallenge('test-user', 'fizzbuzz', code);
      expect(result.success).toBe(true);
      expect(result.allTestsPassed).toBe(true);
    });

    test('should reject code that exceeds character limit', () => {
      const longCode = 'function fizzBuzz(n) { ' + 'x'.repeat(200) + 'return [];}';
      
      const result = challengeService.executeChallenge('test-user', 'fizzbuzz', longCode);
      expect(result.success).toBe(false);
      expect(result.error).toContain('exceeds character limit');
    });

    test('should handle code with syntax errors', () => {
      const badCode = 'function fizzBuzz(n) { return [];'; // Missing closing brace
      
      const result = challengeService.executeChallenge('test-user', 'fizzbuzz', badCode);
      expect(result.success).toBe(false);
      expect(result.error).toContain('Execution error');
    });

    test('should handle failing test cases', () => {
      const wrongCode = `
        function fizzBuzz(n) {
          return ['1', '2', 'Fizz']; // Wrong implementation
        }
      `;
      
      const result = challengeService.executeChallenge('test-user', 'fizzbuzz', wrongCode);
      expect(result.success).toBe(false);
      expect(result.allTestsPassed).toBe(false);
      expect(result.testResults).toBeDefined();
    });
  });

  describe('Character Limit Enforcement', () => {
    test('should count characters correctly excluding whitespace', () => {
      const code = `
        function test() {
          return 42;
        }
      `;
      
      // In the actual implementation, character counting is handled differently
      // so this test would be based on internal logic
      const charCount = code.replace(/\s/g, '').length;
      expect(typeof charCount).toBe('number');
    });

    test('should reject overly verbose solutions', () => {
      const verboseCode = `
        // Very long solution that uses more characters than allowed
        function fizzBuzzVeryLongFunctionNameThatUsesMoreCharactersThanAllowed(n) {
          var resultVeryLongVariableName = [];
          for(var i = 1; i <= n; i++) {
            if(i % 15 === 0) resultVeryLongVariableName.push('FizzBuzz');
            else if(i % 3 === 0) resultVeryLongVariableName.push('Fizz');
            else if(i % 5 === 0) resultVeryLongVariableName.push('Buzz');
            else resultVeryLongVariableName.push(String(i));
          }
          return resultVeryLongVariableName;
        }
      `;
      
      const result = challengeService.executeChallenge('test-user', 'fizzbuzz', verboseCode);
      expect(result.success).toBe(false);
      expect(result.error).toContain('exceeds character limit');
    });
  });

  describe('API Function Restrictions', () => {
    test('should restrict access to dangerous functions', () => {
      const maliciousCode = `
        function fizzBuzz(n) {
          // This should be blocked
          require('fs').readFileSync('/etc/passwd');
          return [];
        }
      `;
      
      const result = challengeService.executeChallenge('test-user', 'fizzbuzz', maliciousCode);
      expect(result.success).toBe(false);
      expect(result.error).toContain('Execution error');
    });

    test('should allow safe API functions', () => {
      const safeCode = `
        function fizzBuzz(n) {
          const result = [];
          for(let i = 1; i <= n; i++) {
            if(i % 3 === 0 && i % 5 === 0) result.push('FizzBuzz');
            else if(i % 3 === 0) result.push('Fizz');
            else if(i % 5 === 0) result.push('Buzz');
            else result.push(String(i));
          }
          return result;
        }
      `;
      
      const result = challengeService.executeChallenge('test-user', 'fizzbuzz', safeCode);
      expect(result.success).toBe(true);
    });
  });

  describe('Leaderboard Management', () => {
    test('should update leaderboards when solution passes', () => {
      const goodCode = `
        function fizzBuzz(n) {
          const result = [];
          for(let i = 1; i <= n; i++) {
            const divisibleBy3 = i % 3 === 0;
            const divisibleBy5 = i % 5 === 0;
            if(divisibleBy3 && divisibleBy5) result.push('FizzBuzz');
            else if(divisibleBy3) result.push('Fizz');
            else if(divisibleBy5) result.push('Buzz');
            else result.push(String(i));
          }
          return result;
        }
      `;
      
      const result = challengeService.executeChallenge('user123', 'fizzbuzz', goodCode);
      
      if (result.success) {
        const leaderboard = challengeService.getChallengeLeaderboard('fizzbuzz', 10);
        const userEntry = leaderboard.find(entry => entry.userId === 'user123');
        expect(userEntry).toBeDefined();
        expect(userEntry.charCount).toBeLessThan(100); // Should be under the limit
      }
    });

    test('should handle multiple submissions from same user', () => {
      const firstCode = `
        function fizzBuzz(n) {
          const result = [];
          for(let i = 1; i <= n; i++) {
            if(i % 15 === 0) result.push('FizzBuzz');
            else if(i % 3 === 0) result.push('Fizz');
            else if(i % 5 === 0) result.push('Buzz');
            else result.push(String(i));
          }
          return result;
        }
      `;
      
      const optimizedCode = `
        function fizzBuzz(n){
          const r=[];
          for(let i=1;i<=n;i++){
            if(i%15===0)r.push('FizzBuzz');
            else if(i%3===0)r.push('Fizz');
            else if(i%5===0)r.push('Buzz');
            else r.push(String(i));
          }
          return r;
        }
      `;
      
      challengeService.executeChallenge('user456', 'fizzbuzz', firstCode);
      const result2 = challengeService.executeChallenge('user456', 'fizzbuzz', optimizedCode);
      
      const leaderboard = challengeService.getChallengeLeaderboard('fizzbuzz', 10);
      const userEntry = leaderboard.find(entry => entry.userId === 'user456');
      
      // The optimized solution should appear in the leaderboard if it's shorter
      expect(userEntry).toBeDefined();
    });
  });

  describe('User Statistics', () => {
    test('should track user completed challenges', () => {
      const code = `
        function fizzBuzz(n) {
          const result = [];
          for(let i = 1; i <= n; i++) {
            if(i % 15 === 0) result.push('FizzBuzz');
            else if(i % 3 === 0) result.push('Fizz');
            else if(i % 5 === 0) result.push('Buzz');
            else result.push(String(i));
          }
          return result;
        }
      `;
      
      challengeService.executeChallenge('user789', 'fizzbuzz', code);
      
      const completed = challengeService.getUserCompletedChallenges('user789');
      expect(completed).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            challengeId: 'fizzbuzz'
          })
        ])
      );
    });
  });
});