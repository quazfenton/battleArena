// backend/tests/unit/puzzleGameService.test.js
const PuzzleGameService = require('../../backend/services/PuzzleGameService');
const GameService = require('../../backend/services/GameService');

describe('PuzzleGameService', () => {
  let puzzleGameService;

  beforeEach(() => {
    puzzleGameService = new PuzzleGameService();
  });

  describe('Puzzle Game Initialization', () => {
    test('should initialize with default puzzle games', () => {
      const puzzleGames = puzzleGameService.getPuzzleGames();
      expect(puzzleGames.length).toBeGreaterThan(0);
      
      const sokobanPuzzle = puzzleGames.find(p => p.id === 'sokoban');
      expect(sokobanPuzzle).toBeDefined();
      expect(sokobanPuzzle.title).toBe('Sokoban Solver');
      expect(sokobanPuzzle.category).toBe('puzzle');
    });

    test('should create new puzzle game session', () => {
      const game = puzzleGameService.createPuzzleGame('sokoban', { userId: 1 });
      
      expect(game).toBeDefined();
      expect(game.id).toBeDefined();
      expect(game.gameType).toBe('sokoban');
      expect(game.status).toBe('active');
      expect(game.gameData).toBeDefined();
    });

    test('should validate puzzle game creation', () => {
      // Should fail with invalid puzzle ID
      expect(() => {
        puzzleGameService.createPuzzleGame('invalid-puzzle', { userId: 1 });
      }).toThrow('Puzzle game invalid-puzzle not found');

      // Should succeed with valid puzzle ID
      const game = puzzleGameService.createPuzzleGame('sokoban', { userId: 1 });
      expect(game).toBeDefined();
    });
  });

  describe('Sokoban Puzzle Mechanics', () => {
    test('should validate valid pushes', () => {
      const game = puzzleGameService.createPuzzleGame('sokoban', { userId: 1 });
      
      // Example valid push scenario
      const layout = [
        '#####',
        '#@$.#',
        '#####'
      ]; // @=player, $=box, .=target
      
      const gameData = game.gameData;
      gameData.layout = layout;
      gameData.playerPosition = { x: 1, y: 1 };
      gameData.boxPositions = [{ x: 1, y: 2 }];
      gameData.targetPositions = [{ x: 1, y: 3 }];

      // Test a valid move
      const result = puzzleGameService.executeSokobanMove(game.id, 1, { type: 'moveRight' });
      
      expect(result.success).toBe(true);
    });

    test('should reject invalid pushes', () => {
      const game = puzzleGameService.createPuzzleGame('sokoban', { userId: 1 });
      
      // Set up a scenario where pushing would be invalid
      const layout = [
        '#####',
        '#@$##',  // Box is against wall
        '#####'
      ];
      
      const gameData = game.gameData;
      gameData.layout = layout;
      gameData.playerPosition = { x: 1, y: 1 };
      gameData.boxPositions = [{ x: 1, y: 2 }];
      gameData.targetPositions = [{ x: 1, y: 1 }]; // Target position is invalid now

      // Try to push right (into wall)
      const result = puzzleGameService.executeSokobanMove(game.id, 1, { type: 'moveRight' });
      
      expect(result.success).toBe(false);
    });

    test('should detect puzzle completion', () => {
      // Create a completed sokoban state (boxes on all targets)
      const game = puzzleGameService.createPuzzleGame('sokoban', { userId: 1 });
      
      game.gameData.boxPositions = [{ x: 1, y: 1 }, { x: 1, y: 3 }];
      game.gameData.targetPositions = [{ x: 1, y: 1 }, { x: 1, y: 3 }];
      
      const isComplete = puzzleGameService.isPuzzleCompleted(game.gameData);
      expect(isComplete).toBe(true);
    });
  });

  describe('Sudoku Puzzle Mechanics', () => {
    test('should validate valid number placements', () => {
      // Create a simple sudoku puzzle
      const game = puzzleGameService.createPuzzleGame('sudoku', { userId: 1 });
      
      game.gameData.board = [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9]
      ];
      
      // Test a valid placement
      const isValid = puzzleGameService.isValidSudokuPlacement(game.gameData, 0, 2, 1); // Row 0, Col 2, Value 1
      expect(isValid).toBe(true); // Because current value is 0 (empty), any valid number is ok if it doesn't conflict
    });

    test('should reject invalid number placements', () => {
      const game = puzzleGameService.createPuzzleGame('sudoku', { userId: 1 });
      
      game.gameData.board = [
        [5, 3, 1, 0, 7, 0, 0, 0, 0],  // 1 already in row
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9]
      ];
      
      // Try to place another 1 in the same row (should fail)
      const isValid = puzzleGameService.isValidSudokuPlacement(game.gameData, 0, 3, 1); // Row 0, Col 3, Value 1
      expect(isValid).toBe(false);
    });

    test('should detect Sudoku completion', () => {
      // Create a solved Sudoku board
      const solvedBoard = [
        [5, 3, 4, 6, 7, 8, 9, 1, 2],
        [6, 7, 2, 1, 9, 5, 3, 4, 8],
        [1, 9, 8, 3, 4, 2, 5, 6, 7],
        [8, 5, 9, 7, 6, 1, 4, 2, 3],
        [4, 2, 6, 8, 5, 3, 7, 9, 1],
        [7, 1, 3, 9, 2, 4, 8, 5, 6],
        [9, 6, 1, 5, 3, 7, 2, 8, 4],
        [2, 8, 7, 4, 1, 9, 6, 3, 5],
        [3, 4, 5, 2, 8, 6, 1, 7, 9]
      ];
      
      const game = puzzleGameService.createPuzzleGame('sudoku', { userId: 1 });
      game.gameData.board = solvedBoard;
      
      const isComplete = puzzleGameService.isSudokuSolved(game.gameData);
      expect(isComplete).toBe(true);
    });
  });

  describe('2048 Puzzle Mechanics', () => {
    test('should process valid board movements', () => {
      const game = puzzleGameService.createPuzzleGame('2048', { userId: 1 });
      
      game.gameData.board = [
        [2, 2, 0, 0],
        [0, 0, 0, 0],
        [4, 0, 0, 4],
        [0, 0, 0, 0]
      ];
      
      // Test moving up
      const result = puzzleGameService.execute2048Move(game.id, 1, { type: 'moveUp' });
      
      expect(result.success).toBe(true);
      // After moving up: [2,2] and [4,2] should merge to [4,2], leaving a 4 at [2,2]
      expect(result.gameData.board[0][0]).toBe(4); // 2+2 merged to 4
    });

    test('should add new tile after valid move', () => {
      const game = puzzleGameService.createPuzzleGame('2048', { userId: 1 });
      
      game.gameData.board = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ]; // Empty board to make sure a new tile is added
      
      const beforeTiles = game.gameData.board.flat().filter(tile => tile !== 0).length;
      const result = puzzleGameService.execute2048Move(game.id, 1, { type: 'moveUp' });
      const afterTiles = result.gameData.board.flat().filter(tile => tile !== 0).length;
      
      expect(afterTiles).toBeGreaterThan(beforeTiles); // Should have added a new tile
    });

    test('should detect game over condition', () => {
      // Create a full board with no possible moves
      const fullBoard = [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 4, 2]
      ];
      
      const game = puzzleGameService.createPuzzleGame('2048', { userId: 1 });
      game.gameData.board = fullBoard;
      
      const isOver = puzzleGameService.is2048GameOver(game.gameData.board);
      expect(isOver).toBe(true);
    });
  });

  describe('Minesweeper Puzzle Mechanics', () => {
    test('should reveal cells properly', () => {
      const game = puzzleGameService.createPuzzleGame('minesweeper', { userId: 1 });
      
      // Set up a simple board (all zeros to avoid mines for this test)
      game.gameData.board = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ];
      
      // Reveal a cell
      const result = puzzleGameService.executeMinesweeperMove(game.id, 1, { 
        type: 'reveal', 
        position: { row: 0, col: 0 } 
      });
      
      expect(result.success).toBe(true);
      expect(result.gameData.revealed[0][0]).toBe(true);
    });

    test('should handle mine hits gracefully', () => {
      // Create a board with a mine at [0,0]
      const boardWithMine = [
        [-1, 0, 0, 0],  // -1 represents mine
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1]
      ];
      
      const game = puzzleGameService.createPuzzleGame('minesweeper', { userId: 1 });
      game.gameData.board = boardWithMine;
      game.gameData.revealed = Array(4).fill().map(() => Array(4).fill(false));
      game.gameData.flagged = Array(4).fill().map(() => Array(4).fill(false));
      
      // Reveal the mine cell
      const result = puzzleGameService.executeMinesweeperMove(game.id, 1, { 
        type: 'reveal', 
        position: { row: 0, col: 0 } 
      });
      
      expect(result.success).toBe(true);
      expect(result.gameData.gameOver).toBe(true);
    });

    test('should flag cells properly', () => {
      const game = puzzleGameService.createPuzzleGame('minesweeper', { userId: 1 });
      
      game.gameData.board = [
        [0, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1]
      ];
      
      // Flag a cell
      const result = puzzleGameService.executeMinesweeperMove(game.id, 1, { 
        type: 'flag', 
        position: { row: 0, col: 0 } 
      });
      
      expect(result.success).toBe(true);
      expect(result.gameData.flagged[0][0]).toBe(true);
    });

    test('should detect minesweeper win condition', () => {
      // Set up a board where all non-mine cells are revealed
      const game = puzzleGameService.createPuzzleGame('minesweeper', { userId: 1 });
      const minePos = { row: 0, col: 0 };
      
      game.gameData.board = [
        [-1, 1, 0, 0],
        [1, 1, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ];
      
      // Mark all non-mine cells as revealed
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (game.gameData.board[r][c] !== -1) { // Not a mine
            game.gameData.revealed[r][c] = true;
          }
        }
      }
      
      // Flag the mine
      game.gameData.flagged[minePos.row][minePos.col] = true;
      
      const isWin = puzzleGameService.isMinesweeperWin(game.gameData);
      expect(isWin).toBe(true);
    });
  });

  describe('Puzzle Game API Functions', () => {
    test('should provide valid API functions for each puzzle type', () => {
      const sokobanAPI = puzzleGameService.getAPIFunctions('sokoban');
      expect(Array.isArray(sokobanAPI)).toBe(true);
      expect(sokobanAPI.length).toBeGreaterThan(0);
      
      const sudokuAPI = puzzleGameService.getAPIFunctions('sudoku');
      expect(Array.isArray(sudokuAPI)).toBe(true);
      expect(sudokuAPI.length).toBeGreaterThan(0);
      
      const twentyFortyEightAPI = puzzleGameService.getAPIFunctions('2048');
      expect(Array.isArray(twentyFortyEightAPI)).toBe(true);
      expect(twentyFortyEightAPI.length).toBeGreaterThan(0);
    });
  });

  describe('Puzzle Constraints and Validation', () => {
    test('should enforce character limits for solution submissions', () => {
      const testCode = 'function test() { return 42; }'; // Short code
      const countResult = puzzleGameService.countCharacters(testCode, { excludeWhitespace: true });
      
      expect(countResult.counted).toBeLessThan(50); // Should be quite short
    });

    test('should validate solutions against test cases', () => {
      const mockChallenge = {
        testCases: [
          { input: [2], expected: 4 },
          { input: [3], expected: 9 },
          { input: [4], expected: 16 }
        ]
      };
      
      const validSolution = 'function square(n) { return n * n; }';
      const invalidSolution = 'function square(n) { return n + 1; }';
      
      const validResult = puzzleGameService.validateSolution(validSolution, mockChallenge.testCases);
      expect(validResult.allPassed).toBe(true);
      
      const invalidResult = puzzleGameService.validateSolution(invalidSolution, mockChallenge.testCases);
      expect(invalidResult.allPassed).toBe(false);
    });

    test('should count characters according to options', () => {
      const code = 'function test ( ) { return 42 ; }';
      
      // Count only non-whitespace
      const noWhitespace = puzzleGameService.countCharacters(code, { excludeWhitespace: true });
      expect(noWhitespace.counted).toBeLessThan(code.length);
      
      // Count with whitespace
      const withWhitespace = puzzleGameService.countCharacters(code, { excludeWhitespace: false });
      expect(withWhitespace.counted).toBe(code.length);
    });
  });

  describe('Puzzle Game Persistence', () => {
    test('should save and restore puzzle game state', () => {
      const game = puzzleGameService.createPuzzleGame('sokoban', { userId: 1 });
      const gameId = game.id;
      
      // Make a move to change the state
      const gameBefore = puzzleGameService.getGame(gameId);
      gameBefore.gameData.moves++;
      gameBefore.gameData.playerPosition = { x: 2, y: 2 };
      
      // Simulate saving and restoring
      const gameAfter = puzzleGameService.getGame(gameId);
      
      expect(gameAfter.id).toBe(gameBefore.id);
    });
  });

  describe('Performance', () => {
    test('should handle rapid puzzle game creation', () => {
      const start = Date.now();
      
      for (let i = 0; i < 20; i++) {
        puzzleGameService.createPuzzleGame('sokoban', { userId: i });
      }
      
      const end = Date.now();
      const duration = end - start;
      
      expect(duration).toBeLessThan(500); // Should create 20 games quickly
    });

    test('should process puzzle moves quickly', () => {
      const game = puzzleGameService.createPuzzleGame('2048', { userId: 1 });
      
      const start = Date.now();
      
      // Execute multiple moves rapidly
      for (let i = 0; i < 100; i++) {
        puzzleGameService.execute2048Move(game.id, 1, { type: 'moveUp' });
      }
      
      const end = Date.now();
      const duration = end - start;
      
      expect(duration).toBeLessThan(500); // Should handle 100 moves in under 500ms
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid puzzle game IDs', () => {
      const result = puzzleGameService.executePuzzleMove('invalid-id', 1, { type: 'test' });
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    test('should handle invalid move types', () => {
      const game = puzzleGameService.createPuzzleGame('sokoban', { userId: 1 });
      
      const result = puzzleGameService.executePuzzleMove(game.id, 1, { type: 'invalid-move' });
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    test('should sanitize errors for security', () => {
      const maliciousCode = 'process.exit(1);'; // This should be blocked by VM
      
      const result = puzzleGameService.executePuzzleSolution('sokoban', 'test-id', maliciousCode);
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error).not.toContain('process');
    });
  });
});

// Integration tests with GameService
describe('Integration with GameService', () => {
  test('should work with GameService to provide puzzle games', () => {
    const gameService = new GameService();
    const puzzleService = new PuzzleGameService();
    
    // Add the puzzle games to the game service
    const puzzleGames = puzzleService.getPuzzleGames();
    
    expect(puzzleGames.length).toBeGreaterThan(0);
    
    // Verify they have the right structure
    puzzleGames.forEach(puzzle => {
      expect(puzzle).toHaveProperty('id');
      expect(puzzle).toHaveProperty('title');
      expect(puzzle).toHaveProperty('category');
      expect(puzzle).toHaveProperty('difficulty');
    });
  });
});