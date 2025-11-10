// backend/services/AdditionalGameService.js
const db = require('../db/connection');

class AdditionalGameService {
  constructor() {
    this.activeGames = new Map();
    this.gameTemplates = new Map(); // Store game templates
    
    this.initGameTemplates();
  }

  // Initialize game templates
  initGameTemplates() {
    const defaultGames = [
      {
        id: 'maze-runner',
        title: 'Maze Runner',
        description: 'Guide your bot through a complex maze to reach the goal',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'single-player',
        category: 'puzzle',
        difficulty: 'medium',
        duration: '5-10 min',
        apiFunctions: [
          'moveForward()', 'moveBackward()', 'turnLeft()', 'turnRight()',
          'scanSurroundings()', 'getPosition()', 'getMazeLayout()',
          'getGoalPosition()', 'isGoalReached()'
        ],
        initialBoard: [
          ['#', '#', '#', '#', '#', '#', '#', '#', '#', '#', '#', '#'],
          ['#', 'S', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', '#'],
          ['#', '#', '#', '#', ' ', '#', '#', '#', ' ', '#', ' ', '#'],
          ['#', ' ', ' ', ' ', ' ', ' ', ' ', '#', ' ', '#', ' ', '#'],
          ['#', ' ', '#', '#', '#', '#', ' ', '#', ' ', '#', ' ', '#'],
          ['#', ' ', ' ', ' ', ' ', ' ', ' ', '#', ' ', '#', ' ', '#'],
          ['#', '#', '#', '#', '#', '#', ' ', '#', ' ', '#', ' ', '#'],
          ['#', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', '#'],
          ['#', ' ', '#', '#', '#', '#', '#', '#', '#', '#', ' ', '#'],
          ['#', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', '#'],
          ['#', '#', '#', '#', '#', '#', '#', '#', '#', '#', 'G', '#'],
          ['#', '#', '#', '#', '#', '#', '#', '#', '#', '#', '#', '#']
        ],
        constraints: {
          maxMoves: 100,
          maxChars: 100
        }
      },
      {
        id: 'capture-the-flag',
        title: 'Capture the Flag',
        description: 'Team-based strategy to capture opponent flags while defending your own',
        maxPlayers: 4,
        minPlayers: 2,
        gameMode: 'multiplayer',
        category: 'strategy',
        difficulty: 'hard',
        duration: '10-20 min',
        apiFunctions: [
          'moveForward()', 'moveBackward()', 'turnLeft()', 'turnRight()',
          'shoot()', 'scan()', 'getPosition()', 'getFlagPosition()',
          'getEnemyPositions()', 'getTeammatePositions()', 'captureFlag()',
          'defendFlag()', 'getScore()'
        ],
        initialBoard: null, // Would be generated dynamically
        constraints: {
          maxTime: 1200, // 20 minutes
          maxChars: 200
        }
      },
      {
        id: 'resource-war',
        title: 'Resource War',
        description: 'Economic strategy game with resource collection and base building',
        maxPlayers: 6,
        minPlayers: 2,
        gameMode: 'multiplayer',
        category: 'strategy',
        difficulty: 'hard',
        duration: '15-30 min',
        apiFunctions: [
          'collectResource()', 'buildStructure(type)', 'upgradeStructure(id)',
          'attackEntity(targetId)', 'getPosition()', 'getResourceCount()',
          'getEntityPositions()', 'getStructureTypes()'
        ],
        initialBoard: null, // Would be generated dynamically
        constraints: {
          maxTime: 1800, // 30 minutes
          startingResources: { gold: 100, wood: 50, stone: 50 },
          maxPopulation: 20
        }
      },
      {
        id: 'puzzle-runner',
        title: 'Puzzle Runner',
        description: 'Solve sequential puzzles with programming bots',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'hard',
        duration: '10-20 min',
        apiFunctions: [
          'getBoardState()', 'getCell(row, col)', 'isValidMove(row, col)',
          'makeMove(row, col)', 'isPuzzleSolved()', 'getHints()'
        ],
        initialBoard: null, // Would be generated dynamically
        constraints: {
          maxMoves: 50,
          maxChars: 150
        }
      },
      {
        id: 'tower-defense',
        title: 'Tower Defense',
        description: 'Program defensive structures to stop waves of enemies',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'strategy',
        category: 'strategy',
        difficulty: 'hard',
        duration: '10-15 min',
        apiFunctions: [
          'placeTower(x, y, type)', 'upgradeTower(id)', 'getEnemyPath()',
          'getEnemyPositions()', 'getTowerRange(id)', 'getResources()',
          'getTowerPositions()', 'getWaveInfo()'
        ],
        initialBoard: null, // Would be generated dynamically
        constraints: {
          maxTime: 900, // 15 minutes
          maxChars: 250
        }
      },
      {
        id: 'trading-simulator',
        title: 'Trading Bot',
        description: 'Create bots that trade assets to maximize profits',
        maxPlayers: 6,
        minPlayers: 2,
        gameMode: 'simulation',
        category: 'simulation',
        difficulty: 'hard',
        duration: '15-45 min',
        apiFunctions: [
          'buy(symbol, amount)', 'sell(symbol, amount)', 'getMarketData()',
          'getPortfolio()', 'getAssetPrice(symbol)', 'getHistoricalData()',
          'getTransactionHistory()', 'getTopTraders()'
        ],
        initialBoard: null, // Market simulation
        constraints: {
          maxTime: 2700, // 45 minutes
          startingCapital: 10000,
          marketVolatility: 0.02
        }
      },
      {
        id: 'word-search',
        title: 'Word Search Solver',
        description: 'Program a bot to efficiently find words in a grid',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'medium',
        duration: '5-10 min',
        apiFunctions: [
          'getGrid()', 'findWord(word)', 'getWordPositions(word)',
          'isValidDirection(row, col, direction, word)',
          'getDirections()', 'getFoundWords()'
        ],
        initialBoard: {
          grid: [
            ['c', 'a', 't', 'd', 'o', 'g', 'r', 'a', 't'],
            ['p', 'i', 'g', 'l', 'i', 'o', 'n', 'e', 'l'],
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
        constraints: {
          maxTime: 600, // 10 minutes
          maxChars: 180
        }
      },
      {
        id: 'sokoban',
        title: 'Sokoban Solver',
        description: 'Program a bot to push boxes to designated targets',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'hard',
        duration: '10-15 min',
        apiFunctions: [
          'moveUp()', 'moveDown()', 'moveLeft()', 'moveRight()',
          'canPushBox(direction)', 'getBoxPositions()', 'getTargetPositions()',
          'isSolved()', 'getGameState()'
        ],
        initialBoard: {
          layout: [
            ['#', '#', '#', '#', '#', '#', '#'],
            ['#', ' ', ' ', ' ', ' ', ' ', '#'],
            ['#', ' ', '#', 'B', '#', ' ', '#'],
            ['#', ' ', ' ', '.', ' ', ' ', '#'],
            ['#', '#', '#', '#', '@', '#', '#'],
            ['#', '#', '#', '#', '#', '#', '#']
          ]
        },
        constraints: {
          maxMoves: 200,
          maxChars: 200
        }
      },
      {
        id: '2048',
        title: '2048 Bot',
        description: 'Create a bot that efficiently plays the 2048 game',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'medium',
        duration: '10-20 min',
        apiFunctions: [
          'moveUp()', 'moveDown()', 'moveLeft()', 'moveRight()',
          'getBoardState()', 'getScore()', 'getLargestTile()',
          'isGameOver()', 'getPossibleMoves()'
        ],
        initialBoard: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0]
        ],
        constraints: {
          maxTime: 1200, // 20 minutes
          maxChars: 150
        }
      },
      {
        id: 'minesweeper',
        title: 'Minesweeper Solver',
        description: 'Create a bot to solve minesweeper efficiently',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'hard',
        duration: '10-20 min',
        apiFunctions: [
          'revealCell(row, col)', 'flagCell(row, col)', 'getBoardState()',
          'getCell(row, col)', 'getAdjacentCells(row, col)', 'calculateProbability(row, col)',
          'getFlagPositions()', 'getRevealedPositions()'
        ],
        initialBoard: null, // Would be generated dynamically
        constraints: {
          maxTime: 1200, // 20 minutes
          maxChars: 220
        }
      },
      {
        id: 'battleship',
        title: 'Battleship Commander',
        description: 'Strategically place ships and target opponent positions',
        maxPlayers: 2,
        minPlayers: 2,
        gameMode: 'strategy',
        category: 'strategy',
        difficulty: 'medium',
        duration: '5-15 min',
        apiFunctions: [
          'placeShips(shipConfig)', 'attack(row, col)', 'getBoardState()',
          'getShipPositions()', 'getPreviousAttacks()', 'getHitProbability(row, col)',
          'evaluateShot(row, col)'
        ],
        initialBoard: {
          player1Board: Array(10).fill().map(() => Array(10).fill(0)),
          player2Board: Array(10).fill().map(() => Array(10).fill(0)),
          ships: [5, 4, 3, 3, 2] // Carrier, Battleship, Cruiser, Submarine, Destroyer
        },
        constraints: {
          maxTime: 900, // 15 minutes
          maxChars: 180
        }
      },
      {
        id: 'connect-four',
        title: 'Connect Four Master',
        description: 'Implement a bot that plays Connect Four optimally',
        maxPlayers: 2,
        minPlayers: 2,
        gameMode: 'strategy',
        category: 'strategy',
        difficulty: 'medium',
        duration: '3-8 min',
        apiFunctions: [
          'dropPiece(column)', 'getBoardState()', 'isColumnFull(column)',
          'getPossibleColumns()', 'checkWin()', 'evaluatePosition()',
          'getThreats()', 'getBlockOpportunities()'
        ],
        initialBoard: Array(6).fill().map(() => Array(7).fill(0)), // 0=empty, 1=player1, 2=player2
        constraints: {
          maxTime: 480, // 8 minutes
          maxChars: 160
        }
      }
      {
        id: 'sudoku-golf',
        title: 'Sudoku Golf',
        description: 'Solve Sudoku puzzles with minimal character code',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'hard',
        duration: '10-20 min',
        apiFunctions: [
          'getBoardState()', 'setCellValue(row, col, value)', 'isValidPlacement(row, col, value)',
          'getPossibleValues(row, col)', 'isSolved()', 'findEmptyCell()'
        ],
        initialBoard: {
          grid: [
            [5, 3, 0, 0, 7, 0, 0, 0, 0],
            [6, 0, 0, 1, 9, 5, 0, 0, 0],
            [0, 9, 8, 0, 0, 0, 0, 6, 0],
            [8, 0, 0, 0, 6, 0, 0, 0, 3],
            [4, 0, 0, 8, 0, 3, 0, 0, 1],
            [7, 0, 0, 0, 2, 0, 0, 0, 6],
            [0, 6, 0, 0, 0, 0, 2, 8, 0],
            [0, 0, 0, 4, 1, 9, 0, 0, 5],
            [0, 0, 0, 0, 8, 0, 0, 7, 9]
          ]
        },
        constraints: {
          maxChars: 250,
          allowedFunctions: ['for', 'Array', 'conditionals', 'Math']
        }
      },
      {
        id: 'n-queens',
        title: 'N-Queens Solver',
        description: 'Place N queens on an N×N chessboard so that no two queens threaten each other',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'hard',
        duration: '15-25 min',
        apiFunctions: [
          'placeQueen(row, col)', 'isSafe(row, col)', 'getBoardState()',
          'isSolved()', 'getPreviousQueens()'
        ],
        initialBoard: {
          n: 4,
          board: Array(4).fill().map(() => Array(4).fill(0))
        },
        constraints: {
          maxChars: 200,
          allowedFunctions: ['for', 'conditionals', 'recursion', 'backtracking']
        }
      },
      {
        id: 'lights-out',
        title: 'Lights Out',
        description: 'Turn off all lights with the minimum number of moves',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'medium',
        duration: '5-15 min',
        apiFunctions: [
          'pressButton(row, col)', 'getLightState(row, col)', 'getBoardState()',
          'isSolved()', 'getMovesCount()'
        ],
        initialBoard: {
          size: 3,
          grid: [
            [1, 1, 1],
            [1, 0, 1],  // 0=off, 1=on
            [1, 1, 1]
          ]
        },
        constraints: {
          maxChars: 180,
          allowedFunctions: ['for', 'conditionals', 'array methods']
        }
      },
      {
        id: 'sliding-puzzle',
        title: 'Sliding Puzzle',
        description: 'Arrange numbered tiles in order with fewest moves',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'medium',
        duration: '5-20 min',
        apiFunctions: [
          'slideTile(row, col)', 'getEmptyPosition()', 'getBoardState()',
          'isSolved()', 'getMoveHistory()'
        ],
        initialBoard: {
          size: 3,
          grid: [
            [1, 2, 3],
            [4, 5, 0],
            [7, 8, 6]
          ] // 0 represents empty space
        },
        constraints: {
          maxChars: 220,
          allowedFunctions: ['for', 'conditionals', 'array methods']
        }
      },
      {
        id: 'tower-of-hanoi',
        title: 'Tower of Hanoi',
        description: 'Move disks from source to destination following rules',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'hard',
        duration: '10-20 min',
        apiFunctions: [
          'moveDisk(source, destination)', 'getPegState(peg)', 'getDisks()',
          'isSolved()', 'getMovesCount()'
        ],
        initialBoard: {
          disks: 3,
          source: [3, 2, 1],
          auxiliary: [],
          destination: []
        },
        constraints: {
          maxChars: 140,
          allowedFunctions: ['array methods', 'conditionals', 'recursion']
        }
      },
      {
        id: 'word-search',
        title: 'Word Search Solver',
        description: 'Find words in a grid within character limits',
        maxPlayers: 1,
        minPlayers: 1,
        gameMode: 'puzzle',
        category: 'puzzle',
        difficulty: 'medium',
        duration: '5-10 min',
        apiFunctions: [
          'findWord(word)', 'getGrid()', 'getWordPositions(word)',
          'isValidDirection(startRow, startCol, direction, word)',
          'getDirections()', 'getFoundWords()'
        ],
        initialBoard: {
          grid: [
            ['c', 'a', 't', 'd', 'o', 'g', 'r', 'a', 't'],
            ['p', 'i', 'g', 'l', 'i', 'o', 'n', 'e', 'l'],
            ['c', 'o', 'w', 'o', 'f', 'x', 'b', 'i', 'r'],
            ['h', 'o', 'r', 's', 'e', 'd', 'o', 'n', 'k'],
            ['e', 'l', 'e', 'p', 'h', 'a', 'n', 't', 's'],
            ['m', 'o', 'u', 's', 'e', 'r', 'a', 'b', 'b'],
            ['r', 'a', 'b', 'b', 'i', 't', 'c', 'a', 't']
          ],
          words: ['cat', 'dog', 'pig', 'lion', 'cow', 'horse', 'elephant', 'mouse', 'rabbit', 'bird', 'donkey', 'monkey']
        },
        constraints: {
          maxChars: 200,
          allowedFunctions: ['string methods', 'array methods', 'conditionals']
        }
      }
    ];

    defaultGames.forEach(game => {
      this.gameTemplates.set(game.id, game);
    });
  }

  // Create a new game based on template
  createGame(gameId, playerIds, options = {}) {
    const gameTemplate = this.gameTemplates.get(gameId);
    if (!gameTemplate) {
      throw new Error(`Game template ${gameId} not found`);
    }

    if (playerIds.length < gameTemplate.minPlayers || playerIds.length > gameTemplate.maxPlayers) {
      throw new Error(`Invalid number of players. Required: ${gameTemplate.minPlayers}-${gameTemplate.maxPlayers}`);
    }

    const gameInstanceId = this.generateGameId();

    const gameInstance = {
      id: gameInstanceId,
      templateId: gameId,
      title: gameTemplate.title,
      gameState: {
        board: gameTemplate.initialBoard ? JSON.parse(JSON.stringify(gameTemplate.initialBoard)) : this.generateGameBoard(gameId),
        players: playerIds.map((id, index) => ({
          id,
          position: index,
          score: 0,
          status: 'active',
          timeRemaining: options.timeLimit || gameTemplate.constraints.maxTime
        })),
        currentPlayer: 0,
        turn: 1,
        status: 'active',
        startTime: new Date(),
        endTime: null
      },
      players: playerIds,
      options,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.activeGames.set(gameInstanceId, gameInstance);
    return gameInstance;
  }

  // Generate game-specific board
  generateGameBoard(gameId) {
    switch(gameId) {
      case 'minesweeper':
        return this.generateMinesweeperBoard(10, 10, 15); // 10x10 board with 15 mines
      case 'resource-war':
        return this.generateResourceWarBoard(20, 20, playerIds.length);
      case 'trading-simulator':
        return this.generateMarketData();
      case 'battleship':
        return {
          board: Array(10).fill().map(() => Array(10).fill(0)),
          ships: [5, 4, 3, 3, 2],
          hits: Array(10).fill().map(() => Array(10).fill(0))
        };
      case 'connect-four':
        return Array(6).fill().map(() => Array(7).fill(0));
      default:
        return Array(8).fill().map(() => Array(8).fill(0)); // Default 8x8 grid
    }
  }

  // Generate minesweeper board
  generateMinesweeperBoard(width, height, mineCount) {
    const board = Array(height).fill().map(() => Array(width).fill(0));
    
    // Place mines randomly
    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
      const x = Math.floor(Math.random() * width);
      const y = Math.floor(Math.random() * height);
      
      if (board[y][x] !== -1) { // -1 represents a mine
        board[y][x] = -1;
        minesPlaced++;
        
        // Update adjacent cells
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const ny = y + dy;
            const nx = x + dx;
            
            if (ny >= 0 && ny < height && nx >= 0 && nx < width && board[ny][nx] !== -1) {
              board[ny][nx]++;
            }
          }
        }
      }
    }
    
    return {
      board,
      revealed: Array(height).fill().map(() => Array(width).fill(false)),
      flagged: Array(height).fill().map(() => Array(width).fill(false)),
      mines: mineCount
    };
  }

  // Generate resource war board
  generateResourceWarBoard(width, height, numPlayers) {
    const board = {
      width,
      height,
      entities: [],
      resources: [],
      structures: [],
      spawns: []
    };
    
    // Create spawn points spaced evenly
    for (let i = 0; i < numPlayers; i++) {
      const spawnX = Math.floor((width / numPlayers) * i) + Math.floor(width / numPlayers / 2);
      const spawnY = Math.floor(height / 2);
      
      board.spawns.push({ x: spawnX, y: spawnY, playerId: i });
      
      // Add initial base for each player
      board.structures.push({
        x: spawnX,
        y: spawnY,
        type: 'base',
        owner: i,
        health: 100,
        level: 1
      });
    }
    
    // Generate random resources
    for (let i = 0; i < 20; i++) {
      const x = Math.floor(Math.random() * width);
      const y = Math.floor(Math.random() * height);
      
      board.resources.push({
        x,
        y,
        type: ['gold', 'wood', 'stone', 'food'][Math.floor(Math.random() * 4)],
        amount: Math.floor(Math.random() * 20) + 10
      });
    }
    
    return board;
  }

  // Generate market data for trading simulator
  generateMarketData() {
    const assets = [
      { symbol: 'BTCUSD', price: 30000, volatility: 0.03 },
      { symbol: 'ETHUSD', price: 1800, volatility: 0.04 },
      { symbol: 'ADAUSD', price: 0.45, volatility: 0.06 },
      { symbol: 'SOLUSD', price: 95, volatility: 0.07 },
      { symbol: 'EURUSD', price: 1.0850, volatility: 0.01 },
      { symbol: 'GBPUSD', price: 1.2650, volatility: 0.012 }
    ];
    
    return {
      assets: assets.map(asset => ({
        ...asset,
        history: [asset.price],
        lastUpdated: Date.now()
      })),
      timestamp: Date.now()
    };
  }

  // Get game by ID
  getGame(gameId) {
    return this.activeGames.get(gameId);
  }

  // Execute action in a game
  executeGameAction(gameId, playerId, action) {
    const game = this.activeGames.get(gameId);
    if (!game) {
      return { success: false, error: 'Game not found' };
    }

    // Validate player is in game
    if (!game.players.includes(playerId)) {
      return { success: false, error: 'Player not in game' };
    }

    // Validate game is active
    if (game.gameState.status !== 'active') {
      return { success: false, error: 'Game is not active' };
    }

    // Process the action based on game type
    const result = this.processGameAction(game, playerId, action);

    if (result.success) {
      // Update game state
      game.updatedAt = new Date();
      
      // Check for win conditions
      const winResult = this.checkWinConditions(game);
      if (winResult.winner) {
        game.gameState.status = 'completed';
        game.gameState.winner = winResult.winner;
        game.gameState.reason = winResult.reason;
        game.gameState.endTime = new Date();
        
        // Save game to database
        this.saveGameToDB(game);
      }
    }

    return result;
  }

  // Process game-specific action
  processGameAction(game, playerId, action) {
    const playerIndex = game.players.indexOf(playerId);
    
    if (playerIndex === -1) {
      return { success: false, error: 'Player not in game' };
    }

    switch(game.templateId) {
      case 'maze-runner':
        return this.processMazeAction(game, playerId, action);
      case '2048':
        return this.process2048Action(game, playerId, action);
      case 'minesweeper':
        return this.processMinesweeperAction(game, playerId, action);
      case 'connect-four':
        return this.processConnectFourAction(game, playerId, action);
      case 'battleship':
        return this.processBattleshipAction(game, playerId, action);
      case 'word-search':
        return this.processWordSearchAction(game, playerId, action);
      case 'sokoban':
        return this.processSokobanAction(game, playerId, action);
      case 'resource-war':
        return this.processResourceWarAction(game, playerId, action);
      case 'tower-defense':
        return this.processTowerDefenseAction(game, playerId, action);
      case 'trading-simulator':
        return this.processTradingAction(game, playerId, action);
      case 'capture-the-flag':
        return this.processCTFAction(game, playerId, action);
      default:
        return { success: false, error: 'Unknown game type' };
    }
  }

  // Process maze runner action
  processMazeAction(game, playerIndex, action) {
    if (action.type !== 'move') {
      return { success: false, error: 'Invalid action type for maze runner' };
    }

    const { direction } = action;
    const directions = {
      'up': [-1, 0],
      'down': [1, 0],
      'left': [0, -1],
      'right': [0, 1]
    };

    if (!directions[direction]) {
      return { success: false, error: 'Invalid direction' };
    }

    // In a real implementation, this would move the player in the maze
    // For now, we'll just return success
    return { success: true, action: action };
  }

  // Process 2048 action
  process2048Action(game, action) {
    if (action.type !== 'move') {
      return { success: false, error: 'Invalid action type for 2048' };
    }

    const { direction } = action;
    if (!['up', 'down', 'left', 'right'].includes(direction)) {
      return { success: false, error: 'Invalid direction for 2048' };
    }

    // In a real implementation, this would execute the 2048 move
    // For now, we'll just return success
    return { success: true, action: action };
  }

  // Process Connect Four action
  processConnectFourAction(game, playerIndex, action) {
    if (action.type !== 'drop') {
      return { success: false, error: 'Invalid action type for Connect Four' };
    }

    const { column } = action;
    if (column < 0 || column > 6) {
      return { success: false, error: 'Invalid column for Connect Four' };
    }

    // In a real implementation, this would drop a piece in Connect Four
    // For now, we'll just return success
    return { success: true, action: action };
  }

  // Check win conditions for various games
  checkWinConditions(game) {
    switch(game.templateId) {
      case 'maze-runner':
        // Check if player reached goal
        return this.checkMazeWin(game);
      case '2048':
        // Check if player reached 2048 tile
        return this.check2048Win(game);
      case 'connect-four':
        // Check for four in a row
        return this.checkConnectFourWin(game);
      case 'minesweeper':
        // Check if all non-mine cells are revealed
        return this.checkMinesweeperWin(game);
      case 'sokoban':
        // Check if all boxes are on targets
        return this.checkSokobanWin(game);
      case 'battleship':
        // Check if all opponent's ships are sunk
        return this.checkBattleshipWin(game);
      default:
        // Default: No win condition
        return { winner: null, reason: null };
    }
  }

  // Check maze win condition
  checkMazeWin(game) {
    // Simplified - in real implementation would check maze layout
    // and goal position
    return { winner: null, reason: null }; // No automatic win checking
  }

  // Check 2048 win condition
  check2048Win(game) {
    // Check if any tile has reached 2048
    const board = game.gameState.board;
    if (Array.isArray(board) && Array.isArray(board[0])) {
      for (let row = 0; row < board.length; row++) {
        for (let col = 0; col < board[0].length; col++) {
          if (board[row][col] === 2048) {
            return { 
              winner: game.players[0], // First player wins
              reason: 'reached_2048' 
            };
          }
        }
      }
    }
    
    // Also check if no moves are possible
    if (this.noMovesPossible(game)) {
      return { 
        winner: null, // Draw/no winner
        reason: 'no_moves_possible' 
      };
    }
    
    return { winner: null, reason: null };
  }

  // Check if no moves are possible in 2048
  noMovesPossible(game) {
    // Simplified check - in real implementation would check all possible moves
    return false;
  }

  // Check Connect Four win condition
  checkConnectFourWin(game) {
    // Simplified check - in real implementation would check for 4 in a row
    return { winner: null, reason: null };
  }

  // Check Minesweeper win condition
  checkMinesweeperWin(game) {
    // Check if all non-mine cells have been revealed
    if (game.gameState.board && game.gameState.board.revealed) {
      const { board, revealed } = game.gameState.board;
      const totalCells = board.length * board[0].length;
      const totalMines = game.gameState.board.mines;
      let revealedCount = 0;
      
      for (let row = 0; row < revealed.length; row++) {
        for (let col = 0; col < revealed[0].length; col++) {
          if (revealed[row][col]) revealedCount++;
        }
      }
      
      if (revealedCount === totalCells - totalMines) {
        return { 
          winner: game.players[0], // Single player wins
          reason: 'all_squares_revealed_except_mines' 
        };
      }
    }
    
    return { winner: null, reason: null };
  }

  // Check Sokoban win condition
  checkSokobanWin(game) {
    // Check if all boxes are on target positions
    // Simplified check
    return { winner: null, reason: null };
  }

  // Check Battleship win condition
  checkBattleshipWin(game) {
    // Check if all ships of any player are sunk
    // Simplified check
    return { winner: null, reason: null };
  }

  // Save game to database
  async saveGameToDB(game) {
    try {
      const query = `
        INSERT INTO additional_games 
          (game_uuid, game_type, player_ids, status, game_mode, game_config, game_state, result_data, duration_seconds)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id
      `;
      
      await db.query(query, [
        game.id,
        game.templateId,
        game.players,
        game.gameState.status,
        'competitive', // default mode
        JSON.stringify(game.options),
        JSON.stringify(game.gameState),
        JSON.stringify(game.resultData || {}),
        Math.floor((new Date() - game.gameState.startTime) / 1000)
      ]);
    } catch (error) {
      console.error('Error saving game to DB:', error);
      // Don't throw - saving to DB shouldn't break gameplay
    }
  }

  // Get available games
  getAvailableGames(filters = {}) {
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
    
    return games;
  }

  // Get game by ID
  getGameTemplate(gameId) {
    return this.gameTemplates.get(gameId);
  }

  // Generate unique game ID
  generateGameId() {
    return `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get active games
  getActiveGames() {
    return Array.from(this.activeGames.values());
  }

  // Update game state
  updateGameState(gameId, newState) {
    const game = this.activeGames.get(gameId);
    if (game) {
      game.gameState = { ...game.gameState, ...newState };
      game.updatedAt = new Date();
      return game;
    }
    return null;
  }

  // End game session
  endGameSession(gameId) {
    const game = this.activeGames.get(gameId);
    if (game) {
      game.gameState.status = 'completed';
      game.gameState.endTime = new Date();
      
      // Save to database
      this.saveGameToDB(game);
      
      // Remove from active games
      this.activeGames.delete(gameId);
      
      return game;
    }
    return null;
  }
}

module.exports = new AdditionalGameService();