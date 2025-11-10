// backend/services/PuzzleGameService.js
const db = require('../db/connection');
const { VM } = require('vm2');
const User = require('../models/User');
const ChessGame = require('../models/ChessGame');

class PuzzleGameService {
  constructor() {
    this.activePuzzles = new Map(); // Store active puzzle games
    this.puzzleTemplates = new Map(); // Store puzzle templates
    this.puzzleLeaderboards = new Map(); // Store puzzle leaderboards
    this.puzzleSubmissions = new Map(); // Store user submissions per puzzle
    
    this.initPuzzleTemplates();
  }

  // Initialize puzzle templates
  initPuzzleTemplates() {
    const defaultPuzzles = [
      {
        id: 'sudoku-classic',
        title: 'Sudoku Classic',
        description: 'Solve classic Sudoku puzzles with minimal character count',
        category: 'puzzle',
        difficulty: 'medium',
        constraints: {
          maxChars: 250,
          allowedFunctions: ['for', 'conditionals', 'Array', 'Math']
        },
        initialBoard: [
          [5, 3, 0, 0, 7, 0, 0, 0, 0],
          [6, 0, 0, 1, 9, 5, 0, 0, 0],
          [0, 9, 8, 0, 0, 0, 0, 6, 0],
          [8, 0, 0, 0, 6, 0, 0, 0, 3],
          [4, 0, 0, 8, 0, 3, 0, 0, 1],
          [7, 0, 0, 0, 2, 0, 0, 0, 6],
          [0, 6, 0, 0, 0, 0, 2, 8, 0],
          [0, 0, 0, 4, 1, 9, 0, 0, 5],
          [0, 0, 0, 0, 8, 0, 0, 7, 9]
        ],
        solution: [
          [5, 3, 4, 6, 7, 8, 9, 1, 2],
          [6, 7, 2, 1, 9, 5, 3, 4, 8],
          [1, 9, 8, 3, 4, 2, 5, 6, 7],
          [8, 5, 9, 7, 6, 1, 4, 2, 3],
          [4, 2, 6, 8, 5, 3, 7, 9, 1],
          [7, 1, 3, 9, 2, 4, 8, 5, 6],
          [9, 6, 1, 5, 3, 7, 2, 8, 4],
          [2, 8, 7, 4, 1, 9, 6, 3, 5],
          [3, 4, 5, 2, 8, 6, 1, 7, 9]
        ],
        apiFunctions: [
          'getBoardState()', 'setCellValue(row, col, value)', 'isValidPlacement(row, col, value)',
          'getPossibleValues(row, col)', 'isSolved()', 'findEmptyCell()'
        ],
        starterCode: `function solveSudoku(board) {
  function findEmptyCell() {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === 0) return [r, c];
      }
    }
    return null;
  }

  function isValidPlacement(r, c, num) {
    // Check row
    for (let i = 0; i < 9; i++) {
      if (board[r][i] === num) return false;
    }
    
    // Check column
    for (let i = 0; i < 9; i++) {
      if (board[i][c] === num) return false;
    }
    
    // Check 3x3 box
    const boxRow = Math.floor(r / 3) * 3;
    const boxCol = Math.floor(c / 3) * 3;
    for (let br = 0; br < 3; br++) {
      for (let bc = 0; bc < 3; bc++) {
        if (board[boxRow + br][boxCol + bc] === num) return false;
      }
    }
    
    return true;
  }

  function solve() {
    const pos = findEmptyCell();
    if (!pos) return true; // Puzzle solved
    
    const [r, c] = pos;
    for (let num = 1; num <= 9; num++) {
      if (isValidPlacement(r, c, num)) {
        board[r][c] = num;
        
        if (solve()) return true;
        
        board[r][c] = 0; // Backtrack
      }
    }
    
    return false; // Trigger backtrack
  }
  
  solve();
  return board;
}`
      },
      {
        id: 'maze-pathfinder',
        title: 'Maze Pathfinder',
        description: 'Find the shortest path through a maze with minimal character code',
        category: 'puzzle',
        difficulty: 'hard',
        constraints: {
          maxChars: 200,
          allowedFunctions: ['for', 'conditionals', 'array_methods', 'queue']
        },
        initialBoard: {
          maze: [
            [1, 1, 1, 1, 1, 1, 1, 1, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 1],
            [1, 0, 1, 1, 1, 1, 1, 0, 1],
            [1, 0, 1, 0, 0, 0, 1, 0, 1],
            [1, 0, 1, 0, 1, 0, 1, 0, 1],
            [1, 0, 0, 0, 1, 0, 0, 0, 1],
            [1, 1, 1, 0, 1, 1, 1, 0, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 1],
            [1, 1, 1, 1, 1, 1, 1, 1, 1]
          ],
          startPos: [1, 1],
          endPos: [7, 7]
        },
        solution: {
          path: [[1,1], [1,2], [1,3], [1,4], [1,5], [1,6], [1,7], [2,7], [3,7], [4,7], [5,7], [6,7], [7,7]]
        },
        apiFunctions: [
          'getMazeLayout()', 'getStartPos()', 'getEndPos()', 'isValidMove(row, col)',
          'getShortestPath()', 'isPathComplete()', 'getNeighbors(row, col)'
        ],
        starterCode: `function findPath(maze, start, end) {
  const q = [[...start, [start]]]; // [row, col, path]
  const visited = Array(maze.length).fill().map(() => Array(maze[0].length).fill(false));
  
  const dirs = [[0,1],[1,0],[0,-1],[-1,0]];
  
  while(q.length) {
    const [r, c, path] = q.shift();
    if(r === end[0] && c === end[1]) return path;
    
    if(visited[r][c]) continue;
    visited[r][c] = true;

    for(const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if(nr >= 0 && nr < maze.length && nc >= 0 && nc < maze[0].length && 
         !visited[nr][nc] && maze[nr][nc] === 0) {
        q.push([nr, nc, [...path, [nr, nc]]]);
      }
    }
  }
  return [];
}`
      },
      {
        id: 'tower-of-hanoi',
        title: 'Tower of Hanoi',
        description: 'Solve Tower of Hanoi with minimal character count',
        category: 'puzzle',
        difficulty: 'medium',
        constraints: {
          maxChars: 180,
          allowedFunctions: ['array_methods', 'recursion', 'conditionals']
        },
        initialBoard: {
          disks: 3,
          source: [3, 2, 1], // [largest, medium, smallest]
          auxiliary: [],
          destination: []
        },
        solution: { steps: 7 }, // For 3 disks: 2^3 - 1 = 7 steps
        apiFunctions: [
          'moveDisk(source, destination)', 'getSourceState()', 'getAuxiliaryState()',
          'getDestinationState()', 'isSolved()', 'getTotalSteps()'
        ],
        starterCode: `function hanoi(n, src, aux, dst) {
  if(n === 1) {
    dst.push(src.pop());
    return 1;
  }
  let steps = hanoi(n-1, src, dst, aux);
  dst.push(src.pop());
  steps++;
  steps += hanoi(n-1, aux, src, dst);
  return steps;
}`
      },
      {
        id: 'lights-out',
        title: 'Lights Out',
        description: 'Turn off all lights with minimal moves in character-limited code',
        category: 'puzzle',
        difficulty: 'medium',
        constraints: {
          maxChars: 220,
          allowedFunctions: ['for', 'conditionals', 'array_methods']
        },
        initialBoard: {
          size: 3,
          grid: [
            [1, 1, 1],
            [1, 0, 1],
            [1, 1, 1]
          ]
        },
        solution: {
          moves: [
            [1, 1], // Press center light
            [0, 1], // Press top middle
            [1, 0], // Press middle left
            [1, 2], // Press middle right
            [2, 1]  // Press bottom middle
          ]
        },
        apiFunctions: [
          'pressLight(row, col)', 'getLightState(row, col)', 'getGridState()',
          'isAllLightsOut()', 'getMoves()', 'simulatePress(row, col)'
        ],
        starterCode: `function solveLightsOut(grid) {
  // For 3x3 grid, solution involves pressing opposite positions
  const size = 3;
  const moves = [];
  
  // Try pressing lights to turn them all off
  for(let r = 0; r < size; r++) {
    for(let c = 0; c < size; c++) {
      if(grid[r][c] === 1) { // Light is on
        // Press the light and store it in moves
        moves.push([r, c]);
        pressLight(grid, r, c);
      }
    }
  }
  
  return moves;
}

function pressLight(grid, r, c) {
  const size = grid.length;
  const dirs = [[0,0], [0,1], [0,-1], [1,0], [-1,0]]; // Current + neighbors
  
  for(const [dr, dc] of dirs) {
    const nr = r + dr, nc = c + dc;
    if(nr >= 0 && nr < size && nc >= 0 && nc < size) {
      grid[nr][nc] = 1 - grid[nr][nc]; // Toggle
    }
  }
}`
      },
      {
        id: 'sliding-puzzle',
        title: 'Sliding Puzzle',
        description: 'Arrange numbered tiles in order with minimal moves in shortest code',
        category: 'puzzle',
        difficulty: 'hard',
        constraints: {
          maxChars: 280,
          allowedFunctions: ['for', 'conditionals', 'array_methods', 'bfs']
        },
        initialBoard: {
          size: 3,
          grid: [
            [1, 2, 3],
            [4, 0, 5], // 0 represents empty space
            [7, 8, 6]
          ]
        },
        solution: {
          moves: ['right', 'up', 'up', 'left', 'left', 'down', 'right', 'right', 'down', 'left']
        },
        apiFunctions: [
          'slideTile(direction)', 'getEmptyPosition()', 'getBoardState()',
          'isSolved()', 'getPossibleMoves()', 'getManhattanDistance()'
        ],
        starterCode: `function solveSlidingPuzzle(grid) {
  // Simplified approach using iterative deepening or BFS to find shortest solution
  // In a real implementation, this would be more complex
  const moves = [];
  
  // Find empty position
  let emptyPos = findEmpty(grid);
  
  // Basic solving algorithm
  while(!isSolved(grid)) {
    const nextMove = getNextMove(grid, emptyPos);
    if(nextMove) {
      slideTile(grid, nextMove.direction);
      moves.push(nextMove.direction);
      emptyPos = nextMove.newEmptyPos;
    } else {
      break; // No solution found
    }
  }
  
  return moves;
}

function findEmpty(grid) {
  for(let r = 0; r < grid.length; r++) {
    for(let c = 0; c < grid[0].length; c++) {
      if(grid[r][c] === 0) return {r, c};
    }
  }
  return null;
}

function isSolved(grid) {
  const n = grid.length;
  const solved = Array(n).fill().map((_, r) => 
    Array(n).fill().map((_, c) => r === n-1 && c === n-1 ? 0 : r * n + c + 1)
  );
  
  for(let r = 0; r < n; r++) {
    for(let c = 0; c < n; c++) {
      if(grid[r][c] !== solved[r][c]) return false;
    }
  }
  return true;
}

function slideTile(grid, dir) {
  const empty = findEmpty(grid);
  // Implementation would move adjacent tile into empty space
  return grid;
}

function getNextMove(grid, emptyPos) {
  // Simplified - would need more complex logic for actual solution
  return null;
}`
      },
      {
        id: 'word-search-solver',
        title: 'Word Search Solver',
        description: 'Find words in a grid efficiently in minimal characters',
        category: 'puzzle',
        difficulty: 'medium',
        constraints: {
          maxChars: 190,
          allowedFunctions: ['for', 'string_methods', 'array_methods']
        },
        initialBoard: {
          grid: [
            ['c', 'a', 't', 's', 'o', 'l', 'v', 'e', 'r'],
            ['p', 'i', 'g', 'n', 'i', 'n', 'e', 'l', 'p'],
            ['c', 'o', 'w', 'o', 'f', 'x', 'b', 'i', 'r'],
            ['h', 'o', 'r', 's', 'e', 'd', 'o', 'n', 'k'],
            ['e', 'l', 'e', 'p', 'h', 'a', 'n', 't', 's'],
            ['m', 'o', 'u', 's', 'e', 'r', 'a', 'b', 'b'],
            ['r', 'a', 'b', 'b', 'i', 't', 'c', 'a', 't'],
            ['b', 'i', 'r', 'd', 's', 'e', 'e', 'd', 'o'],
            ['e', 'l', 'k', 'm', 'o', 'n', 'k', 'e', 'y']
          ],
          words: ['cat', 'dog', 'pig', 'lion', 'cow', 'horse', 'elephant', 'mouse', 'rabbit', 'bird', 'donkey', 'monkey']
        },
        solution: {},
        apiFunctions: [
          'findWord(word)', 'getGrid()', 'getWordPositions(word)',
          'isValidDirection(startRow, startCol, direction, word)',
          'getDirections()', 'getFoundWords()'
        ],
        starterCode: `function findWordsInGrid(grid, words) {
  const found = {};
  
  // For each word
  for(const word of words) {
    found[word] = findWordInGrid(grid, word);
  }
  
  return found;
}

function findWordInGrid(grid, word) {
  const directions = [[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]];
  
  for(let r = 0; r < grid.length; r++) {
    for(let c = 0; c < grid[0].length; c++) {
      if(grid[r][c] === word[0]) {
        for(const [dr, dc] of directions) {
          const result = checkDirection(grid, word, r, c, dr, dc);
          if(result) return result;
        }
      }
    }
  }
  return null;
}

function checkDirection(grid, word, startRow, startCol, dr, dc) {
  for(let i = 0; i < word.length; i++) {
    const r = startRow + i * dr;
    const c = startCol + i * dc;
    if(r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] !== word[i]) {
      return null;
    }
  }
  return [
    [startRow, startCol],
    [startRow + (word.length-1) * dr, startCol + (word.length-1) * dc]
  ];
}`
      },
      {
        id: 'n-queens',
        title: 'N-Queens Solver',
        description: 'Place N queens so none can attack each other in minimal chars',
        category: 'puzzle',
        difficulty: 'hard',
        constraints: {
          maxChars: 250,
          allowedFunctions: ['for', 'conditionals', 'array_methods', 'backtracking']
        },
        initialBoard: {
          n: 4,
          board: Array(4).fill().map(() => Array(4).fill(0))
        },
        solution: { positions: [[0,1], [1,3], [2,0], [3,2]] }, // Example for 4-queens
        apiFunctions: [
          'placeQueen(row, col)', 'isSafe(row, col)', 'getBoardState()',
          'isSolved()', 'getAllSolutions()'
        ],
        starterCode: `function solveNQueens(n) {
  const board = Array(n).fill().map(() => Array(n).fill(0));
  const solutions = [];
  
  function isValid(row, col) {
    // Check column
    for(let r = 0; r < row; r++) {
      if(board[r][col] === 1) return false;
    }
    
    // Check diagonal
    for(let r = row-1, c = col-1; r >= 0 && c >= 0; r--, c--) {
      if(board[r][c] === 1) return false;
    }
    
    // Check anti-diagonal
    for(let r = row-1, c = col+1; r >= 0 && c < n; r--, c++) {
      if(board[r][c] === 1) return false;
    }
    
    return true;
  }
  
  function solve(row) {
    if(row === n) {
      solutions.push(JSON.parse(JSON.stringify(board)));
      return;
    }
    
    for(let col = 0; col < n; col++) {
      if(isValid(row, col)) {
        board[row][col] = 1;
        solve(row + 1);
        board[row][col] = 0; // backtrack
      }
    }
  }
  
  solve(0);
  return solutions.length;
}`
      },
      {
        id: 'number-link',
        title: 'Number Link',
        description: 'Connect pairs of numbers with paths that don\'t cross',
        category: 'puzzle',
        difficulty: 'hard',
        constraints: {
          maxChars: 300,
          allowedFunctions: ['for', 'conditionals', 'dfs', 'recursion']
        },
        initialBoard: {
          size: 5,
          grid: [
            [1, 0, 0, 0, 2],
            [0, 0, 0, 0, 0],
            [0, 0, 3, 0, 0],
            [0, 0, 0, 0, 0],
            [4, 0, 0, 0, 4]
          ],
          pairs: { 1: [0,4], 2: [0,0], 3: [2,2], 4: [4,0] } // row,col pairs
        },
        solution: {},
        apiFunctions: [
          'connectNumbers()', 'getPairPositions()', 'getValidPaths(start, end)',
          'isValidPath(path)', 'isSolved()', 'getLinks()'
        ],
        starterCode: `function solveNumberLink(grid, pairs) {
  const n = grid.length;
  const result = JSON.parse(JSON.stringify(grid));
  
  // For each pair, try to find a connecting path
  for(const [num, endPos] of Object.entries(pairs)) {
    const startPos = findNumberPosition(grid, parseInt(num));
    const path = findPathBetween(result, startPos, endPos);
    
    if(path) {
      for(const [r, c] of path) {
        if(result[r][c] === 0) result[r][c] = parseInt(num);
      }
    }
  }
  
  return result;
}

function findNumberPosition(grid, num) {
  for(let r = 0; r < grid.length; r++) {
    for(let c = 0; c < grid[0].length; c++) {
      if(grid[r][c] === num) return [r, c];
    }
  }
  return null;
}

function findPathBetween(grid, start, end) {
  // Implementation would use DFS or BFS to find simple path between two points
  // Without crossing existing paths
  return [];
}`
      }
    ];

    defaultPuzzles.forEach(puzzle => {
      this.puzzleTemplates.set(puzzle.id, puzzle);
      this.puzzleLeaderboards.set(puzzle.id, []);
    });
  }

  // Create a new puzzle game session
  async createPuzzleGame(puzzleId, userId, options = {}) {
    const puzzle = this.puzzleTemplates.get(puzzleId);
    if (!puzzle) {
      throw new Error(`Puzzle ${puzzleId} not found`);
    }

    const puzzleSessionId = this.generatePuzzleSessionId();
    
    const session = {
      id: puzzleSessionId,
      puzzleId,
      userId,
      puzzleTitle: puzzle.title,
      initialState: JSON.parse(JSON.stringify(puzzle.initialBoard)),
      currentState: JSON.parse(JSON.stringify(puzzle.initialBoard)),
      movesMade: 0,
      status: 'active',
      startTime: new Date(),
      completedTime: null,
      charCount: 0,
      userCode: null,
      constraints: puzzle.constraints
    };

    this.activePuzzles.set(puzzleSessionId, session);
    return session;
  }

  // Execute a puzzle solution
  async executePuzzleSolution(sessionId, code) {
    const session = this.activePuzzles.get(sessionId);
    if (!session) {
      throw new Error(`Puzzle session ${sessionId} not found`);
    }

    const puzzle = this.puzzleTemplates.get(session.puzzleId);
    if (!puzzle) {
      throw new Error(`Puzzle ${session.puzzleId} not found`);
    }

    // Count characters according to puzzle constraints
    const charCount = code.replace(/\s/g, '').length;
    if (charCount > puzzle.constraints.maxChars) {
      return {
        success: false,
        error: `Solution too long: ${charCount}/${puzzle.constraints.maxChars} chars`
      };
    }

    // Create a safe execution environment
    const vm = new VM({
      timeout: 2000, // 2 second timeout for complex puzzles
      sandbox: {
        board: JSON.parse(JSON.stringify(session.currentState)),
        ...puzzle.initialBoard,
        console: { log: () => {} } // Disable console logging
      },
      builtin: [],
      external: false,
      allowAsync: false
    });

    try {
      // Execute the user's code
      const result = vm.run(code);
      
      // Validate the result against the puzzle solution
      const isCorrect = this.validatePuzzleResult(result, puzzle.solution);
      
      session.userCode = code;
      session.charCount = charCount;
      
      if (isCorrect) {
        session.status = 'completed';
        session.completedTime = new Date();
        
        // Update leaderboard with this solution
        this.updatePuzzleLeaderboard(session.puzzleId, session.userId, charCount);
        
        return {
          success: true,
          message: 'Puzzle solved!',
          charCount,
          result
        };
      } else {
        return {
          success: false,
          message: 'Solution did not match expected result',
          charCount,
          result
        };
      }
    } catch (error) {
      return {
        success: false,
        error: this.sanitizeError(error.message),
        charCount
      };
    }
  }

  // Validate result against puzzle solution
  validatePuzzleResult(result, expectedSolution) {
    if (!expectedSolution) return true; // If no solution provided, just confirm execution succeeded
    
    if (typeof expectedSolution === 'object' && typeof result === 'object') {
      // For complex solutions, check if they match in structure
      return JSON.stringify(result) === JSON.stringify(expectedSolution) ||
             (Array.isArray(expectedSolution) && Array.isArray(result) && 
              JSON.stringify(result.sort()) === JSON.stringify(expectedSolution.sort()));
    }
    
    return result === expectedSolution;
  }

  // Update puzzle leaderboard
  updatePuzzleLeaderboard(puzzleId, userId, charCount) {
    const leaderboard = this.puzzleLeaderboards.get(puzzleId) || [];
    
    // Check if user already has a solution for this puzzle
    const existingIndex = leaderboard.findIndex(entry => entry.userId === userId);
    
    if (existingIndex !== -1) {
      // If current solution is better (fewer chars), update it
      if (leaderboard[existingIndex].charCount > charCount) {
        leaderboard[existingIndex] = { 
          userId, 
          charCount, 
          timestamp: new Date() 
        };
      }
    } else {
      // Add new solution
      leaderboard.push({ 
        userId, 
        charCount, 
        timestamp: new Date() 
      });
    }
    
    // Sort by character count (ascending - fewer chars is better)
    leaderboard.sort((a, b) => a.charCount - b.charCount);
    
    this.puzzleLeaderboards.set(puzzleId, leaderboard);
  }

  // Get puzzle leaderboard
  async getPuzzleLeaderboard(puzzleId, limit = 10) {
    const leaderboard = this.puzzleLeaderboards.get(puzzleId) || [];
    return leaderboard.slice(0, limit).map((entry, index) => ({
      rank: index + 1,
      userId: entry.userId,
      username: this.getUsername(entry.userId), // In a real implementation, get from DB
      charCount: entry.charCount,
      timestamp: entry.timestamp
    }));
  }

  // Get puzzle by ID
  getPuzzle(puzzleId) {
    return this.puzzleTemplates.get(puzzleId);
  }

  // Get all puzzles
  getAvailablePuzzles(filters = {}) {
    let puzzles = Array.from(this.puzzleTemplates.values());
    
    if (filters.category) {
      puzzles = puzzles.filter(p => p.category === filters.category);
    }
    
    if (filters.difficulty) {
      puzzles = puzzles.filter(p => p.difficulty === filters.difficulty);
    }
    
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      puzzles = puzzles.filter(p => 
        p.title.toLowerCase().includes(searchTerm) || 
        p.description.toLowerCase().includes(searchTerm)
      );
    }
    
    return puzzles;
  }

  // Get user's puzzle statistics
  async getUserPuzzleStats(userId) {
    const completedPuzzles = [];
    const attemptedPuzzles = [];
    
    // Get all user's puzzle sessions
    for (const [puzzleId, leaderboard] of this.puzzleLeaderboards) {
      const userEntry = leaderboard.find(entry => entry.userId === userId);
      if (userEntry) {
        const puzzle = this.puzzleTemplates.get(puzzleId);
        completedPuzzles.push({
          puzzleId,
          title: puzzle.title,
          category: puzzle.category,
          difficulty: puzzle.difficulty,
          charCount: userEntry.charCount,
          timestamp: userEntry.timestamp,
          rank: leaderboard.findIndex(e => e.userId === userId) + 1
        });
      }
    }
    
    return {
      userId,
      completedPuzzles,
      attemptedPuzzles,
      totalSolved: completedPuzzles.length,
      avgCharCount: completedPuzzles.length > 0 
        ? completedPuzzles.reduce((sum, p) => sum + p.charCount, 0) / completedPuzzles.length 
        : 0
    };
  }

  // Get username (would fetch from database in real implementation)
  getUsername(userId) {
    // In a real implementation, this would query the database
    return `User${userId}`;
  }

  // Get active puzzle
  getActivePuzzle(sessionId) {
    return this.activePuzzles.get(sessionId);
  }

  // Get puzzle session by ID
  async getPuzzleSession(sessionId) {
    const session = this.activePuzzles.get(sessionId);
    return session;
  }

  // Generate unique puzzle session ID
  generatePuzzleSessionId() {
    return `puzzle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Sanitize error messages
  sanitizeError(errorMessage) {
    return errorMessage
      .replace(/\/.*?\//g, '[PATH_REDACTED]/')  // Remove file paths
      .replace(/\b[\w\d_]{10,}\b/g, '[IDENTIFIER]') // Remove long identifiers
      .substring(0, 500); // Limit length
  }
}

module.exports = new PuzzleGameService();