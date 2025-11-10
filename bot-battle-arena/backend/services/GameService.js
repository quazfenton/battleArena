// backend/services/GameService.js
const db = require('../db/connection');
const logger = require('../utils/logger');

class GameService {
  constructor() {
    this.activeGames = new Map(); // In-memory storage for active games
    this.gameTemplates = new Map(); // Store available game templates
    this.gameStats = new Map(); // Store game statistics
    this.playerStats = new Map(); // Store player statistics
    
    this.initGameTemplates();
  }

  // Initialize available game templates
  initGameTemplates() {
    const defaultGames = [
      // Chess variants
      {
        id: 'chess-standard',
        title: 'Standard Chess',
        description: 'Classical chess with standard rules',
        category: 'strategy',
        difficulty: 'medium',
        minPlayers: 2,
        maxPlayers: 2,
        duration: '10-60 min',
        apiFunctions: [
          'movePiece(from, to)', 'getBoardState()', 'getValidMoves(piece)', 
          'isInCheck(color)', 'isCheckmate(color)', 'castlingAvailable(color)',
          'enPassantTarget()', 'getKingPosition(color)'
        ],
        constraints: {
          timeControl: '10+0',
          maxChars: 200
        },
        tags: ['chess', 'strategy', 'classic']
      },
      {
        id: 'chess-blitz',
        title: 'Blitz Chess',
        description: 'Fast-paced 5+3 chess games',
        category: 'strategy',
        difficulty: 'hard',
        minPlayers: 2,
        maxPlayers: 2,
        duration: '3-10 min',
        apiFunctions: [
          'movePiece(from, to)', 'getBoardState()', 'getValidMoves(piece)', 
          'isInCheck(color)', 'isCheckmate(color)'
        ],
        constraints: {
          timeControl: '5+3',
          maxChars: 180
        },
        tags: ['chess', 'blitz', 'fast']
      },
      {
        id: 'chess-rapid',
        title: 'Rapid Chess',
        description: 'Standard time control: 15+10',
        category: 'strategy',
        difficulty: 'medium',
        minPlayers: 2,
        maxPlayers: 2,
        duration: '15-25 min',
        apiFunctions: [
          'movePiece(from, to)', 'getBoardState()', 'getValidMoves(piece)',
          'evaluatePosition()', 'getThreats(target)', 'calculateBestMove(depth)'
        ],
        constraints: {
          timeControl: '15+10',
          maxChars: 200
        },
        tags: ['chess', 'rapid', 'balanced']
      },
      {
        id: 'chess-960',
        title: 'Chess960 (Fischer Random)',
        description: 'Randomized back-rank starting position',
        category: 'strategy',
        difficulty: 'hard',
        minPlayers: 2,
        maxPlayers: 2,
        duration: '10-60 min',
        apiFunctions: [
          'movePiece(from, to)', 'getBoardState()', 'getValidMoves(piece)',
          'getCastlingRights()', 'isInCheck(color)', 'isCheckmate(color)'
        ],
        constraints: {
          timeControl: '10+0',
          maxChars: 200
        },
        tags: ['chess', 'variant', 'strategic']
      },

      // Puzzle games
      {
        id: 'sudoku-solver',
        title: 'Sudoku Solver',
        description: 'Program a bot to solve Sudoku puzzles efficiently',
        category: 'puzzle',
        difficulty: 'hard',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '5-15 min',
        apiFunctions: [
          'setCellValue(row, col, value)', 'getBoardState()', 'isValidPlacement(row, col, value)',
          'getPossibleValues(row, col)', 'findEmptyCell()', 'isSolved()'
        ],
        constraints: {
          maxChars: 220,
          allowedFunctions: ['for', 'conditionals', 'arithmetic', 'Math', 'Array']
        },
        tags: ['puzzle', 'logic', 'optimization']
      },
      {
        id: 'maze-solver',
        title: 'Maze Solver',
        description: 'Navigate through complex mazes with minimal characters',
        category: 'puzzle',
        difficulty: 'medium',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '3-10 min',
        apiFunctions: [
          'moveUp()', 'moveDown()', 'moveLeft()', 'moveRight()',
          'scanFront()', 'scanLeft()', 'scanRight()', 'scanBack()',
          'getPosition()', 'getMazeLayout()', 'isExitReached()',
          'getPathToExit()', 'getShortestDistanceToExit()'
        ],
        constraints: {
          maxChars: 180,
          allowedFunctions: ['for', 'conditionals', 'Array', 'Math']
        },
        tags: ['puzzle', 'pathfinding', 'maze']
      },
      {
        id: 'sokoban-solver',
        title: 'Sokoban Solver',
        description: 'Push all boxes to designated targets',
        category: 'puzzle',
        difficulty: 'hard',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '10-20 min',
        apiFunctions: [
          'pushBox(direction)', 'moveUp()', 'moveDown()', 'moveLeft()', 'moveRight()',
          'getBoxPositions()', 'getTargetPositions()', 'getGameState()',
          'isLevelComplete()', 'getDistanceToTarget(boxId, targetId)'
        ],
        constraints: {
          maxChars: 200,
          allowedFunctions: ['for', 'conditionals', 'Array', 'Math']
        },
        tags: ['puzzle', 'logic', 'strategy']
      },
      {
        id: '2048-solver',
        title: '2048 Bot',
        description: 'Create an AI that reaches the highest tile in 2048',
        category: 'puzzle',
        difficulty: 'medium',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '5-15 min',
        apiFunctions: [
          'moveUp()', 'moveDown()', 'moveLeft()', 'moveRight()',
          'getBoardState()', 'getScore()', 'getLargestTile()',
          'evaluatePosition()', 'getPossibleMoves()', 'getPathToTarget(tileValue)'
        ],
        constraints: {
          maxChars: 150,
          allowedFunctions: ['for', 'conditionals', 'Array', 'Math']
        },
        tags: ['puzzle', 'algorithm', 'strategy']
      },
      
      // Strategy games
      {
        id: 'capture-the-flag',
        title: 'Capture the Flag',
        description: 'Team-based strategy to capture opponent flags',
        category: 'strategy',
        difficulty: 'hard',
        minPlayers: 4,
        maxPlayers: 8,
        duration: '10-20 min',
        apiFunctions: [
          'moveForward()', 'moveBackward()', 'turnLeft()', 'turnRight()',
          'scan()', 'getPosition()', 'getFlagPosition(team)',
          'getEnemyPositions()', 'getTeammatePositions()', 'captureFlag()',
          'defendFlag()', 'getScore()', 'getHealth()'
        ],
        constraints: {
          maxChars: 250,
          allowedFunctions: ['for', 'conditionals', 'Math', 'Array']
        },
        tags: ['multiplayer', 'strategy', 'team']
      },
      {
        id: 'tower-defense',
        title: 'Tower Defense',
        description: 'Program defensive structures to stop waves of enemies',
        category: 'strategy',
        difficulty: 'hard',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '10-25 min',
        apiFunctions: [
          'placeTower(x, y, type)', 'upgradeTower(towerId)', 'sellTower(towerId)',
          'getEnemyPath()', 'getEnemyPositions()', 'getTowerRange(towerId)',
          'getResources()', 'getTowerPositions()', 'getWaveInfo()'
        ],
        constraints: {
          maxChars: 300,
          allowedFunctions: ['for', 'conditionals', 'Math', 'Array']
        },
        tags: ['strategy', 'simulation', 'resource']
      },
      {
        id: 'resource-war',
        title: 'Resource War',
        description: 'Economic strategy with resource management and battle',
        category: 'strategy',
        difficulty: 'hard',
        minPlayers: 2,
        maxPlayers: 6,
        duration: '15-30 min',
        apiFunctions: [
          'collectResource()', 'buildStructure(type)', 'upgradeStructure(structureId)',
          'attackTarget(targetId)', 'getPosition()', 'getResourceCount()',
          'getStructurePositions()', 'getEnemyPositions()', 'getTechTree()'
        ],
        constraints: {
          maxChars: 280,
          allowedFunctions: ['for', 'conditionals', 'Math', 'Array']
        },
        tags: ['economy', 'strategy', 'multiplayer']
      },
      
      // Action games
      {
        id: 'snake-ai',
        title: 'Snake AI',
        description: 'Program a bot to achieve the highest score in Snake',
        category: 'action',
        difficulty: 'medium',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '5-10 min',
        apiFunctions: [
          'getBoardState()', 'getFoodPosition()', 'getSnakeBody()',
          'getDirectionToFood()', 'avoidCollision()', 'getPathToFood()',
          'evaluateSafety()', 'predictFutureMoves()'
        ],
        constraints: {
          maxChars: 140,
          allowedFunctions: ['for', 'conditionals', 'Math', 'Array']
        },
        tags: ['action', 'pathfinding', 'ai']
      },
      {
        id: 'tetris-ai',
        title: 'Tetris AI',
        description: 'Create an AI that efficiently arranges falling blocks',
        category: 'action',
        difficulty: 'hard',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '10-20 min',
        apiFunctions: [
          'getBoard()', 'getCurrentPiece()', 'getNextPiece()',
          'moveLeft()', 'moveRight()', 'rotate()', 'hardDrop()',
          'calculateLandingPosition()', 'evaluateLandingSpot(board, piece, position)',
          'getHeightAtColumn(column)', 'getHolesCount()', 'getBumpiness()'
        ],
        constraints: {
          maxChars: 200,
          allowedFunctions: ['for', 'conditionals', 'Math', 'Array']
        },
        tags: ['action', 'optimization', 'ai']
      },
      
      // Simulation games
      {
        id: 'trading-simulator',
        title: 'Trading Bot',
        description: 'Create algorithms for financial trading',
        category: 'simulation',
        difficulty: 'hard',
        minPlayers: 2,
        maxPlayers: 6,
        duration: '15-30 min',
        apiFunctions: [
          'buy(symbol, amount)', 'sell(symbol, amount)', 'getMarketData()',
          'getPortfolio()', 'getAssetPrice(symbol)', 'getHistoricalData()',
          'getTransactionHistory()', 'getTopTraders()'
        ],
        constraints: {
          maxChars: 250,
          allowedFunctions: ['for', 'conditionals', 'Math', 'Array', 'Date']
        },
        tags: ['simulation', 'finance', 'multiplayer']
      },
      {
        id: 'minesweeper-solver',
        title: 'Minesweeper Solver',
        description: 'Create efficient minesweeper solving algorithms',
        category: 'puzzle',
        difficulty: 'medium',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '5-15 min',
        apiFunctions: [
          'revealCell(row, col)', 'flagCell(row, col)', 'getBoardState()',
          'getCell(row, col)', 'getAdjacentCells(row, col)', 'calculateProbability(row, col)',
          'isGameWon()', 'isGameOver()', 'getFlaggedCells()'
        ],
        constraints: {
          maxChars: 220,
          allowedFunctions: ['for', 'conditionals', 'Math', 'Array']
        },
        tags: ['puzzle', 'logic', 'probability']
      },
      {
        id: 'word-search-solver',
        title: 'Word Search Solver',
        description: 'Find words in a grid with programming efficiency',
        category: 'puzzle',
        difficulty: 'medium',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '5-10 min',
        apiFunctions: [
          'getGrid()', 'findWord(word)', 'getWordPositions(word)',
          'isValidDirection(row, col, direction, word)',
          'getDirections()', 'getFoundWords()'
        ],
        constraints: {
          maxChars: 180,
          allowedFunctions: ['for', 'conditionals', 'Array', 'Math']
        },
        tags: ['puzzle', 'strings', 'search']
      },
      {
        id: 'battleship-commander',
        title: 'Battleship Commander',
        description: 'Place ships strategically and target opponent positions',
        category: 'strategy',
        difficulty: 'medium',
        minPlayers: 2,
        maxPlayers: 2,
        duration: '5-15 min',
        apiFunctions: [
          'placeShip(length, startRow, startCol, direction)', 'getBoardState()',
          'attack(row, col)', 'getHitProbability(row, col)', 'getShipPositions()',
          'getPreviousShots()', 'evaluateShot(row, col)'
        ],
        constraints: {
          maxChars: 200,
          allowedFunctions: ['for', 'conditionals', 'Array', 'Math']
        },
        tags: ['strategy', 'probability', 'grid']
      },
      {
        id: 'connect-four-master',
        title: 'Connect Four Master',
        description: 'Implement an optimal Connect Four strategy',
        category: 'strategy',
        difficulty: 'medium',
        minPlayers: 2,
        maxPlayers: 2,
        duration: '3-8 min',
        apiFunctions: [
          'getBoard()', 'dropPiece(column)', 'isValidColumn(column)',
          'getPossibleColumns()', 'checkWin()', 'evaluatePosition()',
          'getThreats()', 'getBlockOpportunities()'
        ],
        constraints: {
          maxChars: 180,
          allowedFunctions: ['for', 'conditionals', 'Array', 'Math']
        },
        tags: ['strategy', 'ai', 'board']
      },
      {
        id: 'checkers-champion',
        title: 'Checkers Champion',
        description: 'Create a bot that plays checkers with advanced strategy',
        category: 'strategy',
        difficulty: 'hard',
        minPlayers: 2,
        maxPlayers: 2,
        duration: '10-20 min',
        apiFunctions: [
          'getBoard()', 'getValidMoves()', 'makeMove(fromRow, fromCol, toRow, toCol)',
          'getJumpMoves()', 'promoteToKing(row, col)', 'evaluateBoard()',
          'getCapturablePieces()', 'preventLoss()'
        ],
        constraints: {
          maxChars: 220,
          allowedFunctions: ['for', 'conditionals', 'Array', 'Math']
        },
        tags: ['strategy', 'board', 'ai']
      },
      
      // Programming challenges
      {
        id: 'code-golf-fizzbuzz',
        title: 'FizzBuzz Code Golf',
        description: 'Implement FizzBuzz in the fewest characters possible',
        category: 'programming',
        difficulty: 'easy',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '5-10 min',
        apiFunctions: [
          'Array methods', 'conditionals', 'modulo (%)', 'arithmetic operations',
          'string operations', 'for/while loops', 'ternary operators'
        ],
        constraints: {
          maxChars: 75,
          allowedFunctions: ['parseInt', 'toString', 'Array', 'String', 'Math', 'conditionals', 'arithmetic']
        },
        tags: ['golf', 'algorithms', 'strings']
      },
      {
        id: 'code-golf-fibonacci',
        title: 'Fibonacci Code Golf',
        description: 'Generate the nth Fibonacci number in minimal characters',
        category: 'programming',
        difficulty: 'medium',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '5-15 min',
        apiFunctions: [
          'conditionals', 'arithmetic operations', 'loops', 'recursion',
          'variable assignment', 'array operations'
        ],
        constraints: {
          maxChars: 65,
          allowedFunctions: ['conditionals', 'arithmetic', 'variables', 'Array', 'Math']
        },
        tags: ['golf', 'algorithms', 'math']
      },
      {
        id: 'code-golf-palindrome',
        title: 'Palindrome Checker Code Golf',
        description: 'Check if a string is a palindrome with minimal code',
        category: 'programming',
        difficulty: 'easy',
        minPlayers: 1,
        maxPlayers: 1,
        duration: '5-10 min',
        apiFunctions: [
          'String methods', 'array operations', 'conditionals',
          'comparison operators', 'method chaining'
        ],
        constraints: {
          maxChars: 70,
          allowedFunctions: ['toLowerCase', 'replace', 'split', 'reverse', 'join', 'String', 'Array', 'conditionals']
        },
        tags: ['golf', 'strings', 'validation']
      },
      {
        id: 'competitive-puzzle-set',
        title: 'Competitive Puzzle Set',
        description: 'Solve programming puzzles in competition against others',
        category: 'programming',
        difficulty: 'hard',
        minPlayers: 2,
        maxPlayers: 20,
        duration: '15-45 min',
        apiFunctions: [
          'getPuzzle()', 'submitSolution()', 'getLeaderboard()', 
          'getTimeRemaining()', 'getScore()'
        ],
        constraints: {
          maxChars: 300,
          allowedFunctions: ['all basic JavaScript functions']
        },
        tags: ['competitive', 'programming', 'puzzle']
      }
    ];

    defaultGames.forEach(game => {
      this.gameTemplates.set(game.id, game);
      this.gameStats.set(game.id, {
        totalGames: 0,
        avgDuration: 0,
        completionRate: 0
      });
    });
  }

  // Get all available games
  getGames(filters = {}) {
    let games = Array.from(this.gameTemplates.values());
    
    if (filters.category) {
      games = games.filter(g => g.category === filters.category);
    }
    
    if (filters.difficulty) {
      games = games.filter(g => g.difficulty === filters.difficulty);
    }
    
    if (filters.maxPlayers) {
      games = games.filter(g => g.maxPlayers <= filters.maxPlayers);
    }
    
    if (filters.minPlayers) {
      games = games.filter(g => g.minPlayers >= filters.minPlayers);
    }
    
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      games = games.filter(g => 
        g.title.toLowerCase().includes(searchTerm) || 
        g.description.toLowerCase().includes(searchTerm) ||
        g.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }
    
    return games;
  }

  // Get a specific game template
  getGame(gameId) {
    return this.gameTemplates.get(gameId);
  }

  // Create a game session
  createGameSession(gameId, playerIds, options = {}) {
    const gameTemplate = this.gameTemplates.get(gameId);
    if (!gameTemplate) {
      throw new Error(`Game ${gameId} not found`);
    }

    if (playerIds.length < gameTemplate.minPlayers || playerIds.length > gameTemplate.maxPlayers) {
      throw new Error(`Invalid number of players for ${gameTemplate.title}. Required: ${gameTemplate.minPlayers}-${gameTemplate.maxPlayers}`);
    }

    const sessionId = this.generateSessionId();
    
    const session = {
      id: sessionId,
      gameId,
      gameTitle: gameTemplate.title,
      players: playerIds.map((id, idx) => ({ id, position: idx, score: 0 })),
      options: { ...gameTemplate.constraints, ...options },
      status: 'waiting',
      currentTurn: 0,
      startTime: new Date(),
      endTime: null,
      winner: null,
      gameData: this.initializeGameSpecificData(gameId, playerIds, options)
    };

    this.activeGames.set(sessionId, session);
    return session;
  }

  // Initialize game-specific data
  initializeGameSpecificData(gameId, playerIds, options) {
    switch(gameId) {
      case 'chess-standard':
      case 'chess-blitz':
      case 'chess-rapid':
      case 'chess-960':
        return {
          board: this.initializeChessBoard(gameId),
          currentPlayer: 'white',
          moveHistory: [],
          capturedPieces: { white: [], black: [] },
          check: false,
          checkmate: false,
          draw: false
        };
        
      case 'sudoku-solver':
        return {
          board: this.generateSudokuPuzzle(options.difficulty || 'medium'),
          solution: [],
          startTime: new Date(),
          attempts: 0
        };
        
      case 'maze-solver':
        return {
          maze: this.generateMaze(options.size || 10),
          playerPosition: { x: 1, y: 1 },
          exitPosition: { x: options.size - 2, y: options.size - 2 },
          moves: 0,
          path: []
        };
        
      case 'sokoban-solver':
        return {
          board: this.generateSokobanLevel(options.difficulty || 'easy'),
          playerPosition: { x: 0, y: 0 },
          boxes: [],
          targets: [],
          moves: 0
        };
        
      case '2048-solver':
        return {
          board: Array(4).fill().map(() => Array(4).fill(0)),
          score: 0,
          gameOver: false,
          highestTile: 2
        };
        
      case 'capture-the-flag':
        return {
          width: 20,
          height: 20,
          players: playerIds.map((id, idx) => ({
            id,
            position: this.getCTFSpawnPosition(idx),
            team: idx % 2,  // Alternate teams
            hasFlag: false,
            score: 0
          })),
          flags: [
            { id: 'flag_team_0', position: { x: 1, y: 1 }, team: 0, captured: false },
            { id: 'flag_team_1', position: { x: 18, y: 18 }, team: 1, captured: false }
          ],
          obstacles: this.generateCTFObstacles(),
          status: 'active'
        };
        
      case 'tower-defense':
        return {
          map: this.generateTowerDefenseMap(),
          path: this.generateTowerDefensePath(),
          towers: [],
          enemies: [],
          resources: 100,
          wave: 1,
          health: 20,
          gameOver: false
        };
        
      case 'snake-ai':
        return {
          board: Array(20).fill().map(() => Array(20).fill(0)),
          snake: [{x: 10, y: 10}],
          food: {x: 15, y: 15},
          direction: 'right',
          score: 0,
          gameOver: false
        };
        
      case 'trading-simulator':
        return {
          assets: this.generateMarketAssets(),
          players: playerIds.map(id => ({
            id,
            capital: options.startingCapital || 10000,
            portfolio: {},
            transactions: []
          })),
          timeStep: 0,
          maxTimeSteps: options.duration || 1000
        };
        
      case 'minesweeper-solver':
        return {
          board: this.generateMinesweeperBoard(options.size || 10, options.mineCount || 10),
          revealed: Array(options.size || 10).fill().map(() => Array(options.size || 10).fill(false)),
          flagged: Array(options.size || 10).fill().map(() => Array(options.size || 10).fill(false)),
          gameOver: false,
          gameWon: false
        };
        
      default:
        return {
          players: playerIds,
          options,
          state: 'initialized'
        };
    }
  }

  // Initialize chess board based on game variant
  initializeChessBoard(gameVariant) {
    const standardLayout = [
      ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
      ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
    ];
    
    switch(gameVariant) {
      case 'chess-960':
        return this.generateChess960Layout();
      default:
        return standardLayout;
    }
  }

  // Generate random Chess960 starting position
  generateChess960Layout() {
    // For simplicity using a predefined setup
    // In a real implementation, this would generate truly random positions
    return [
      ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],  // Random back rank
      ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
    ];
  }

  // Generate a Sudoku puzzle
  generateSudokuPuzzle(difficulty = 'medium') {
    // For now, return a basic medium difficulty puzzle
    // In a real implementation, we'd have different difficulty algorithms
    return [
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
  }

  // Generate a maze
  generateMaze(size = 10) {
    const maze = Array(size).fill().map(() => Array(size).fill(1)); // 1 = wall, 0 = path
    
    // Create path from (1,1) to (size-2, size-2) using depth-first search
    const stack = [[1, 1]];
    maze[1][1] = 0; // Mark starting position as path
    
    const directions = [
      [0, 2], [2, 0], [0, -2], [-2, 0] // Right, Down, Left, Up (using steps of 2)
    ];
    
    while (stack.length > 0) {
      const [cx, cy] = stack[stack.length - 1];
      const neighbors = [];
      
      for (const [dx, dy] of directions) {
        const nx = cx + dx;
        const ny = cy + dy;
        
        if (nx > 0 && nx < size - 1 && ny > 0 && ny < size - 1 && maze[ny][nx] === 1) {
          neighbors.push([nx, ny, cx + Math.floor(dx/2), cy + Math.floor(dy/2)]); // Also store the wall to remove
        }
      }
      
      if (neighbors.length > 0) {
        const [nx, ny, wallX, wallY] = neighbors[Math.floor(Math.random() * neighbors.length)];
        maze[ny][nx] = 0; // Make it a path
        maze[wallY][wallX] = 0; // Remove wall
        stack.push([nx, ny]);
      } else {
        stack.pop();
      }
    }
    
    // Make sure exit is accessible
    maze[size-2][size-2] = 0;
    
    return maze;
  }

  // Generate Sokoban level
  generateSokobanLevel(difficulty = 'easy') {
    // For now, return a basic level
    const sizes = {
      'easy': 7,
      'medium': 10,
      'hard': 12
    };
    
    const size = sizes[difficulty] || 7;
    const board = Array(size).fill().map(() => Array(size).fill(' '));
    
    // Add borders
    for (let i = 0; i < size; i++) {
      board[0][i] = '#'; // Top border
      board[size-1][i] = '#'; // Bottom border
      board[i][0] = '#'; // Left border
      board[i][size-1] = '#'; // Right border
    }
    
    // Place some walls and targets
    if (difficulty === 'easy') {
      board[1][1] = '@'; // Player '@'
      board[2][3] = '$'; // Box '$'
      board[4][4] = '.'; // Target '.'
    }
    
    return board;
  }

  // Get spawn position for CTF
  getCTFSpawnPosition(playerIndex) {
    const spawnPositions = [
      { x: 1, y: 1 },   // Team 0
      { x: 18, y: 18 }, // Team 1
      { x: 1, y: 18 },  // Team 0
      { x: 18, y: 1 }   // Team 1
    ];
    
    return spawnPositions[playerIndex % spawnPositions.length];
  }

  // Generate obstacles for CTF
  generateCTFObstacles() {
    const obstacles = [];
    
    // Add some random obstacles
    for (let i = 0; i < 20; i++) {
      obstacles.push({
        x: Math.floor(Math.random() * 16) + 2,
        y: Math.floor(Math.random() * 16) + 2,
        width: 1,
        height: 1
      });
    }
    
    return obstacles;
  }

  // Generate tower defense map
  generateTowerDefenseMap() {
    // For now, return a simple 10x10 grid
    return Array(10).fill().map(() => Array(10).fill(0));
  }

  // Generate tower defense path
  generateTowerDefensePath() {
    // Simple path from left to right through center
    const path = [];
    for (let x = 0; x < 10; x++) {
      path.push({ x, y: 4 });
    }
    return path;
  }

  // Generate market assets
  generateMarketAssets() {
    return [
      { symbol: 'BTC-USD', price: 30000, volatility: 0.03, volume: 1000 },
      { symbol: 'ETH-USD', price: 1800, volatility: 0.04, volume: 2000 },
      { symbol: 'AAPL', price: 175, volatility: 0.02, volume: 500 },
      { symbol: 'GOOGL', price: 140, volatility: 0.015, volume: 300 },
    ];
  }

  // Generate minesweeper board
  generateMinesweeperBoard(size = 10, mineCount = 10) {
    const board = Array(size).fill().map(() => Array(size).fill(0));
    
    // Place mines randomly
    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
      const x = Math.floor(Math.random() * size);
      const y = Math.floor(Math.random() * size);
      
      if (board[y][x] !== -1) { // -1 represents mine
        board[y][x] = -1;
        minesPlaced++;
        
        // Add 1 to adjacent cells that aren't mines
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            
            if (nx >= 0 && nx < size && ny >= 0 && ny < size && board[ny][nx] !== -1) {
              board[ny][nx]++;
            }
          }
        }
      }
    }
    
    return board;
  }

  // Get a game session
  getGameSession(sessionId) {
    return this.activeGames.get(sessionId);
  }

  // Update a game session
  updateGameSession(sessionId, updates) {
    const session = this.activeGames.get(sessionId);
    if (!session) return null;
    
    Object.assign(session, updates);
    session.updatedAt = new Date();
    
    return session;
  }

  // End a game session
  endGameSession(sessionId, results) {
    const session = this.activeGames.get(sessionId);
    if (!session) return null;
    
    session.status = 'completed';
    session.endTime = new Date();
    session.results = results;
    
    // Update statistics
    const stats = this.gameStats.get(session.gameId);
    if (stats) {
      stats.totalGames++;
      if (session.endTime && session.startTime) {
        stats.avgDuration = (stats.avgDuration * (stats.totalGames - 1) + 
                            (session.endTime - session.startTime) / 1000) / stats.totalGames;
      }
      stats.completionRate = stats.totalGames > 0 ? 
                            session.endTime ? (stats.completionRate * (stats.totalGames - 1) + 1) / stats.totalGames :
                            (stats.completionRate * (stats.totalGames - 1)) / stats.totalGames : 0;
    }
    
    // In a real implementation with database, we would save to DB here
    // For now, just remove from active games
    this.activeGames.delete(sessionId);
    
    return session;
  }

  // Get user's game statistics
  getUserStats(userId) {
    // In a real implementation, this would aggregate stats from database
    // For now, return mock data
    return {
      userId,
      gamesPlayed: 0,
      gamesWon: 0,
      gamesLost: 0,
      favoriteGame: 'chess-standard',
      winRate: 0,
      rating: 1200,
      lastPlayed: null
    };
  }

  // Get global leaderboard for a specific game
  getLeaderboard(gameId, limit = 10) {
    // In a real implementation, this would query the database
    // For now, return mock data
    return Array.from({ length: Math.min(limit, 5) }, (_, i) => ({
      rank: i + 1,
      userId: `user_${i + 1}`,
      username: `Player ${i + 1}`,
      rating: 1500 - i * 100,
      wins: 50 - i * 5,
      losses: 10 + i * 5,
      gamesPlayed: 60 + i * 10,
      winRate: (50 - i * 5) / (60 + i * 10) * 100
    }));
  }

  // Generate unique session ID
  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get game statistics
  getGameStats(gameId) {
    return this.gameStats.get(gameId) || { totalGames: 0, avgDuration: 0, completionRate: 0 };
  }

  // Get all game statistics
  getAllGameStats() {
    const stats = {};
    for (const [id, stat] of this.gameStats) {
      stats[id] = stat;
    }
    return stats;
  }

  // Get active game sessions
  getActiveGameSessions() {
    return Array.from(this.activeGames.values());
  }

  // Clean up completed games
  cleanupCompletedGames() {
    const completedGameIds = [];
    for (const [id, session] of this.activeGames) {
      if (session.status === 'completed' && 
          Date.now() - new Date(session.endTime).getTime() > 3600000) { // 1 hour old
        completedGameIds.push(id);
      }
    }
    
    completedGameIds.forEach(id => this.activeGames.delete(id));
    return completedGameIds.length;
  }
}

module.exports = new GameService();