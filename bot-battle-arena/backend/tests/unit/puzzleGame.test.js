// backend/tests/unit/puzzleGame.test.js
const PuzzleGameService = require('../../services/PuzzleGameService');

describe('PuzzleGameService', () => {
  let puzzleGameService;

  beforeEach(() => {
    puzzleGameService = new PuzzleGameService();
  });

  describe('Puzzle Creation and Retrieval', () => {
    test('should create a new puzzle game', () => {
      const gameState = {
        board: Array(8).fill().map(() => Array(8).fill(null)),
        player1: { id: 1, name: 'TestPlayer1' },
        player2: { id: 2, name: 'TestPlayer2' },
        currentPlayer: 'player1',
        status: 'active'
      };

      const puzzle = puzzleGameService.createPuzzleGame('maze-navigator', gameState, { difficulty: 'medium' });
      
      expect(puzzle).toBeDefined();
      expect(puzzle.id).toBeDefined();
      expect(puzzle.type).toBe('maze-navigator');
      expect(puzzle.status).toBe('active');
      expect(puzzle.initialState).toBeDefined();
    });

    test('should retrieve available puzzles', () => {
      const puzzles = puzzleGameService.getAvailablePuzzles();
      
      expect(Array.isArray(puzzles)).toBe(true);
      expect(puzzles.length).toBeGreaterThan(0);
      
      const firstPuzzle = puzzles[0];
      expect(firstPuzzle).toHaveProperty('id');
      expect(firstPuzzle).toHaveProperty('title');
      expect(firstPuzzle).toHaveProperty('description');
      expect(firstPuzzle).toHaveProperty('difficulty');
    });

    test('should filter puzzles by category', () => {
      const allPuzzles = puzzleGameService.getAvailablePuzzles();
      const logicPuzzles = puzzleGameService.getAvailablePuzzles({ category: 'logic' });
      
      expect(logicPuzzles.length).toBeLessThanOrEqual(allPuzzles.length);
      logicPuzzles.forEach(puzzle => {
        expect(puzzle.category).toBe('logic');
      });
    });

    test('should filter puzzles by difficulty', () => {
      const hardPuzzles = puzzleGameService.getAvailablePuzzles({ difficulty: 'hard' });
      
      hardPuzzles.forEach(puzzle => {
        expect(puzzle.difficulty).toBe('hard');
      });
    });
  });

  describe('Puzzle Game Execution', () => {
    test('should execute a valid puzzle solution', () => {
      const game = puzzleService.createPuzzleGame('sequence-builder', {}, { difficulty: 'easy' });
      
      const solutionCode = `
        function fibonacci(n) {
          if(n <= 1) return n;
          let a = 0, b = 1;
          for(let i = 2; i <= n; i++) { [a, b] = [b, a + b]; }
          return b;
        }
      `;
      
      const result = puzzleGameService.executePuzzleSolution(game.id, solutionCode);
      
      expect(result.success).toBe(true);
      expect(result.charCount).toBeLessThanOrEqual(game.constraints.maxChars);
    });

    test('should reject solutions that exceed character limits', () => {
      const game = puzzleService.createPuzzleGame('sequence-builder', {}, { difficulty: 'easy' });
      
      const lengthySolution = `
        function fibonacciSequenceCalculator(n) {
          // This function name alone takes more characters
          // than allowed in the constraint
          if(n <= 1) return n;
          let previousNumber = 0, currentNumber = 1;
          for(let iterationCounter = 2; iterationCounter <= n; iterationCounter++) {
            let nextNumber = previousNumber + currentNumber;
            previousNumber = currentNumber;
            currentNumber = nextNumber;
          }
          return currentNumber;
        }
      `;
      
      const result = puzzleGameService.executePuzzleSolution(game.id, lengthySolution);
      
      expect(result.success).toBe(false);
      expect(result.error).toContain('exceeds character limit');
    });

    test('should validate puzzle solutions correctly', () => {
      const game = puzzleService.createPuzzleGame('palindrome-checker', {}, { difficulty: 'easy' });
      
      const validSolution = `
        function isPalindrome(s) {
          const normalized = s.toLowerCase().replace(/[^a-z0-9]/g, '');
          return normalized === normalized.split('').reverse().join('');
        }
      `;
      
      const result = puzzleGameService.executePuzzleSolution(game.id, validSolution);
      
      expect(result.success).toBe(true);
      expect(result.testResults.every(tr => tr.passed)).toBe(true);
    });

    test('should handle invalid syntax in solutions', () => {
      const game = puzzleService.createPuzzleGame('number-sorter', {}, { difficulty: 'easy' });
      
      const invalidSolution = `
        function sortNumbers(arr) {
          // Syntax error - missing closing brace
          return arr.sort((a, b) => a - b);
        // Missing closing brace here
      `;
      
      const result = puzzleGameService.executePuzzleSolution(game.id, invalidSolution);
      
      expect(result.success).toBe(false);
      expect(result.error).toContain('syntax');
    });
  });

  describe('Puzzle Leaderboard', () => {
    test('should update leaderboard when solution is accepted', () => {
      const game = puzzleService.createPuzzleGame('array-sum', {}, { difficulty: 'easy' });
      
      const goodSolution = `function sum(arr){return arr.reduce((a,b)=>a+b,0);}`;
      
      const result = puzzleGameService.executePuzzleSolution(game.id, goodSolution);
      
      if (result.success) {
        const leaderboard = puzzleGameService.getPuzzleLeaderboard(game.puzzleId, 10);
        const userRanking = leaderboard.find(entry => entry.userId === result.userId);
        
        expect(userRanking).toBeDefined();
        expect(userRanking.charCount).toBe(result.charCount);
      }
    });

    test('should maintain leaderboard sorted by character count (ascending)', () => {
      const puzzleId = 'test-puzzle';
      
      // Add multiple solutions with different character counts
      const solutions = [
        { id: 'sol1', userId: 'user1', charCount: 50, code: 'function f(){return 1;}' },
        { id: 'sol2', userId: 'user2', charCount: 30, code: 'f=()=>1;' },
        { id: 'sol3', userId: 'user3', charCount: 70, code: 'function func(){return 1;}' }
      ];
      
      // Simulate adding these to the service
      puzzleService.updatePuzzleLeaderboard(puzzleId, 'user1', 50);
      puzzleService.updatePuzzleLeaderboard(puzzleId, 'user2', 30);
      puzzleService.updatePuzzleLeaderboard(puzzleId, 'user3', 70);
      
      const leaderboard = puzzleService.getPuzzleLeaderboard(puzzleId, 10);
      
      expect(leaderboard[0].charCount).toBe(30); // Shortest solution first
      expect(leaderboard[0].userId).toBe('user2');
      expect(leaderboard[1].charCount).toBe(50);
      expect(leaderboard[2].charCount).toBe(70);
    });
  });

  describe('Character Counting and Validation', () => {
    test('should count characters correctly excluding whitespace', () => {
      const code = `function test() {
        return 42;
      }`;
      
      const charCount = puzzleService.countCharacters(code, { 
        excludeWhitespace: true,
        excludeComments: true 
      }).counted;
      
      // "functiontest(){return42;}" = 22 characters
      expect(charCount).toBe(22);
    });

    test('should count characters correctly including whitespace', () => {
      const code = `function test() {
        return 42;
      }`;
      
      const charCount = puzzleService.countCharacters(code, { 
        excludeWhitespace: false,
        excludeComments: true 
      }).counted;
      
      // Counts all characters including spaces and newlines
      expect(charCount).toBeGreaterThan(22); // Should be more than just the code chars
    });

    test('should handle different constraints properly', () => {
      const game = puzzleService.createPuzzleGame('prime-checker', {}, { difficulty: 'medium' });
      
      expect(game.constraints).toBeDefined();
      expect(game.constraints).toHaveProperty('maxChars');
      expect(typeof game.constraints.maxChars).toBe('number');
    });
  });

  describe('Optimization Suggestions', () => {
    test('should provide character reduction suggestions', () => {
      const verboseCode = `function calculateSumOfNumbersInTheArray(arrayOfNumbers) {
        var resultingSum = 0;
        for(var indexInArray = 0; indexInArray < arrayOfNumbers.length; indexInArray++) {
          resultingSum = resultingSum + arrayOfNumbers[indexInArray];
        }
        return resultingSum;
      }`;
      
      const suggestions = puzzleService.getOptimizationSuggestions(verboseCode);
      
      expect(Array.isArray(suggestions)).toBe(true);
      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions[0]).toContain('shorter');
    });

    test('should suggest variable name shortening', () => {
      const codeWithLongNames = `function processArrayOfData(dataSet) {
        var processedResult = 0;
        for(var iteratorVariable = 0; iteratorVariable < dataSet.length; iteratorVariable++) {
          processedResult += dataSet[iteratorVariable];
        }
        return processedResult;
      }`;
      
      const suggestions = puzzleService.getOptimizationSuggestions(codeWithLongNames);
      
      expect(suggestions.some(suggestion => suggestion.includes('shorter'))).toBe(true);
    });
  });

  describe('Error Handling', () => {
    test('should handle non-existent puzzles', () => {
      const result = puzzleGameService.getPuzzle('non-existent-puzzle');
      expect(result).toBeNull();
    });

    test('should handle invalid solution execution', () => {
      const result = puzzleGameService.executePuzzleSolution('invalid-game-id', 'console.log("test");');
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    test('should sanitize error messages', () => {
      const maliciousCode = `function test() {
        // Malicious code that might expose internal details
        return process.env;
      }`;
      
      const result = puzzleGameService.executePuzzleSolution('test-game', maliciousCode);
      
      if (!result.success) {
        expect(result.error).not.toContain('process.env');
        expect(result.error).not.toContain('internal');
      }
    });
  });

  describe('Puzzle Categories and Filtering', () => {
    test('should get puzzles by category', () => {
      const logicPuzzles = puzzleGameService.getPuzzlesByCategory('logic');
      expect(Array.isArray(logicPuzzles)).toBe(true);
      logicPuzzles.forEach(puzzle => {
        expect(puzzle.category).toBe('logic');
      });
    });

    test('should get puzzles by difficulty', () => {
      const hardPuzzles = puzzleService.getPuzzlesByDifficulty('hard');
      expect(Array.isArray(hardPuzzles)).toBe(true);
      hardPuzzles.forEach(puzzle => {
        expect(puzzle.difficulty).toBe('hard');
      });
    });

    test('should search puzzles by title or description', () => {
      const searchResults = puzzleService.searchPuzzles('sequence');
      expect(Array.isArray(searchResults)).toBe(true);
      
      searchResults.forEach(puzzle => {
        expect(
          puzzle.title.toLowerCase().includes('sequence') || 
          puzzle.description.toLowerCase().includes('sequence')
        ).toBe(true);
      });
    });
  });

  describe('User Puzzle Stats', () => {
    test('should track user\'s puzzle completion', () => {
      const userId = 'test-user-stats';
      const game = puzzleService.createPuzzleGame('simple-addition', {}, { difficulty: 'easy' });
      
      const solution = 'function add(a,b){return a+b;}';
      puzzleService.executePuzzleSolution(game.id, solution);
      
      const stats = puzzleService.getUserPuzzleStats(userId);
      expect(stats).toBeDefined();
      expect(stats.solvedPuzzles).toBeGreaterThanOrEqual(1);
    });

    test('should return user\'s best solutions', () => {
      const userId = 'test-best-solutions';
      const game = puzzleService.createPuzzleGame('fibonacci-calculator', {}, { difficulty: 'medium' });
      
      const solution = 'function f(n){return n<2?n:f(n-1)+f(n-2);}';
      puzzleService.executePuzzleSolution(game.id, solution);
      
      const bestSolutions = puzzleService.getUserBestSolutions(userId);
      expect(Array.isArray(bestSolutions)).toBe(true);
    });
  });
});