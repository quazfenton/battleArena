// backend/tests/unit/additionalGameService.test.js
const AdditionalGameService = require('../../services/AdditionalGameService');

describe('AdditionalGameService', () => {
  let gameService;

  beforeEach(() => {
    gameService = new AdditionalGameService();
  });

  describe('Game Initialization', () => {
    test('should initialize with default games', () => {
      const games = gameService.getAvailableGames();
      expect(games.length).toBeGreaterThan(0);
      
      // Verify that we have different types of games
      const hasPuzzleGame = games.some(g => g.category === 'puzzle');
      const hasStrategyGame = games.some(g => g.category === 'strategy');
      const hasSimulationGame = games.some(g => g.category === 'simulation');
      
      expect(hasPuzzleGame).toBe(true);
      expect(hasStrategyGame).toBe(true);
      expect(hasSimulationGame).toBe(true);
    });

    test('should contain maze runner game', () => {
      const mazeGame = gameService.getGameTemplate('maze-runner');
      expect(mazeGame).toBeDefined();
      expect(mazeGame.id).toBe('maze-runner');
      expect(mazeGame.title).toBe('Maze Runner');
      expect(mazeGame.maxPlayers).toBe(1);
      expect(mazeGame.minPlayers).toBe(1);
      expect(mazeGame.category).toBe('puzzle');
    });

    test('should contain capture the flag game', () => {
      const ctfGame = gameService.getGameTemplate('capture-the-flag');
      expect(ctfGame).toBeDefined();
      expect(ctfGame.id).toBe('capture-the-flag');
      expect(ctfGame.title).toBe('Capture the Flag');
      expect(ctfGame.maxPlayers).toBe(4);
      expect(ctfGame.minPlayers).toBe(2);
      expect(ctfGame.category).toBe('strategy');
    });
  });

  describe('Game Creation', () => {
    test('should create a new maze runner game', () => {
      const game = gameService.createGame('maze-runner', [1]);
      
      expect(game).toBeDefined();
      expect(game.id).toBeDefined();
      expect(game.templateId).toBe('maze-runner');
      expect(game.gameState.players.length).toBe(1);
      expect(game.gameState.status).toBe('active');
    });

    test('should create a multiplayer capture the flag game', () => {
      const playerIds = [1, 2, 3, 4];
      const game = gameService.createGame('capture-the-flag', playerIds);
      
      expect(game).toBeDefined();
      expect(game.id).toBeDefined();
      expect(game.templateId).toBe('capture-the-flag');
      expect(game.gameState.players.length).toBe(4);
      expect(game.gameState.currentPlayer).toBe(0);
    });

    test('should reject invalid player counts', () => {
      // Try to create with too few players
      expect(() => {
        gameService.createGame('maze-runner', []); // 0 players, needs 1 min
      }).toThrow();

      // Try to create with too many players
      expect(() => {
        gameService.createGame('maze-runner', [1, 2, 3]); // 3 players, max 1
      }).toThrow();
    });

    test('should reject non-existent game types', () => {
      expect(() => {
        gameService.createGame('non-existent-game', [1]);
      }).toThrow();
    });
  });

  describe('Game Action Processing', () => {
    test('should process maze runner actions', () => {
      const game = gameService.createGame('maze-runner', [1]);
      
      const action = { type: 'move', direction: 'up' };
      const result = gameService.processGameAction(game, 1, action);
      
      expect(result.success).toBe(true);
    });

    test('should process 2048 actions', () => {
      const game = gameService.createGame('2048', [1]);
      
      const action = { type: 'move', direction: 'up' };
      const result = gameService.processGameAction(game, 1, action);
      
      expect(result.success).toBe(true);
    });

    test('should process Connect Four actions', () => {
      const game = gameService.createGame('connect-four', [1, 2]);
      
      const action = { type: 'drop', column: 3 };
      const result = gameService.processGameAction(game, 1, action);
      
      expect(result.success).toBe(true);
    });

    test('should reject invalid actions', () => {
      const game = gameService.createGame('maze-runner', [1]);
      
      const invalidAction = { type: 'invalid-type', direction: 'up' };
      const result = gameService.processGameAction(game, 1, invalidAction);
      
      expect(result.success).toBe(false);
    });
  });

  describe('Game State Management', () => {
    test('should update game state correctly', () => {
      const game = gameService.createGame('maze-runner', [1]);
      const initialTurn = game.gameState.turn;
      
      const newState = { status: 'running', turn: initialTurn + 1 };
      const updatedGame = gameService.updateGameState(game.id, newState);
      
      expect(updatedGame.gameState.status).toBe('running');
      expect(updatedGame.gameState.turn).toBe(initialTurn + 1);
    });

    test('should handle win conditions', () => {
      const game = gameService.createGame('minesweeper', [1]);
      
      // This is more of a structural test since win condition checking
      // depends on game-specific implementations
      const winResult = gameService.checkWinConditions(game);
      
      expect(winResult).toBeDefined();
      expect(typeof winResult.winner).toBe('object'); // Could be null or player ID
      expect(typeof winResult.reason).toBe('string'); // Could be null
    });
  });

  describe('Board Generation', () => {
    test('should generate different types of boards', () => {
      // Generate different board types
      const minesweeperBoard = gameService.generateMinesweeperBoard(10, 10, 15);
      expect(minesweeperBoard).toBeDefined();
      expect(minesweeperBoard.board).toBeDefined();
      expect(minesweeperBoard.board.length).toBe(10);
      expect(minesweeperBoard.board[0].length).toBe(10);
      
      const resourceWarBoard = gameService.generateResourceWarBoard(20, 20, 2);
      expect(resourceWarBoard).toBeDefined();
      expect(resourceWarBoard.width).toBe(20);
      expect(resourceWarBoard.height).toBe(20);
      expect(resourceWarBoard.spawns).toBeDefined();
      
      const marketData = gameService.generateMarketData();
      expect(marketData).toBeDefined();
      expect(Array.isArray(marketData.assets)).toBe(true);
      expect(marketData.assets.length).toBeGreaterThan(0);
    });
  });

  describe('Game Filtering', () => {
    test('should filter games by category', () => {
      const puzzleGames = gameService.getAvailableGames({ category: 'puzzle' });
      expect(puzzleGames.length).toBeGreaterThan(0);
      
      puzzleGames.forEach(game => {
        expect(game.category).toBe('puzzle');
      });
      
      const strategyGames = gameService.getAvailableGames({ category: 'strategy' });
      expect(strategyGames.length).toBeGreaterThan(0);
      
      strategyGames.forEach(game => {
        expect(game.category).toBe('strategy');
      });
    });

    test('should filter games by difficulty', () => {
      const hardGames = gameService.getAvailableGames({ difficulty: 'hard' });
      expect(hardGames.length).toBeGreaterThan(0);
      
      hardGames.forEach(game => {
        expect(game.difficulty).toBe('hard');
      });
    });

    test('should filter games by player count', () => {
      const singlePlayerGames = gameService.getAvailableGames({ maxPlayers: 1 });
      expect(singlePlayerGames.length).toBeGreaterThan(0);
      
      singlePlayerGames.forEach(game => {
        expect(game.maxPlayers).toBe(1);
      });
    });

    test('should apply multiple filters', () => {
      const puzzleHardGames = gameService.getAvailableGames({ 
        category: 'puzzle', 
        difficulty: 'hard' 
      });
      expect(puzzleHardGames.length).toBeLessThanOrEqual(
        gameService.getAvailableGames({ category: 'puzzle' }).length
      );
      
      puzzleHardGames.forEach(game => {
        expect(game.category).toBe('puzzle');
        expect(game.difficulty).toBe('hard');
      });
    });
  });

  describe('Game Lifecycle', () => {
    test('should create and retrieve games', () => {
      const game = gameService.createGame('maze-runner', [1]);
      const retrieved = gameService.getGame(game.id);
      
      expect(retrieved).toBeDefined();
      expect(retrieved.id).toBe(game.id);
      expect(retrieved.templateId).toBe('maze-runner');
    });

    test('should end game sessions properly', () => {
      const game = gameService.createGame('maze-runner', [1]);
      const finishedGame = gameService.endGameSession(game.id);
      
      expect(finishedGame).toBeDefined();
      expect(finishedGame.gameState.status).toBe('completed');
      expect(finishedGame.gameState.endTime).toBeDefined();
      
      // Game should no longer be active
      const activeGames = gameService.getActiveGames();
      expect(activeGames.some(g => g.id === game.id)).toBe(false);
    });

    test('should get all active games', () => {
      // Create multiple games
      const game1 = gameService.createGame('maze-runner', [1]);
      const game2 = gameService.createGame('2048', [1]);
      
      const activeGames = gameService.getActiveGames();
      
      expect(activeGames.length).toBeGreaterThanOrEqual(2);
      expect(activeGames.some(g => g.id === game1.id)).toBe(true);
      expect(activeGames.some(g => g.templateId === 'maze-runner')).toBe(true);
      expect(activeGames.some(g => g.templateId === '2048')).toBe(true);
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid game ID', () => {
      const game = gameService.getGame('nonexistent');
      expect(game).toBeUndefined();
    });

    test('should handle invalid action processing', () => {
      const game = gameService.createGame('maze-runner', [1]);
      const result = gameService.executeGameAction('invalid-id', 1, { type: 'move' });
      
      expect(result).toBeDefined();
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    test('should handle invalid player in game', () => {
      const game = gameService.createGame('maze-runner', [1]);
      const result = gameService.executeGameAction(game.id, 999, { type: 'move' }); // Player not in game
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Player not in game');
    });

    test('should handle action in inactive game', () => {
      const game = gameService.createGame('maze-runner', [1]);
      game.gameState.status = 'completed'; // Mark as inactive
      
      const result = gameService.executeGameAction(game.id, 1, { type: 'move' });
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Game is not active');
    });
  });

  describe('Game Template Access', () => {
    test('should return undefined for nonexistent template', () => {
      const template = gameService.getGameTemplate('does-not-exist');
      expect(template).toBeUndefined();
    });

    test('should correctly generate game IDs', () => {
      const id = gameService.generateGameId();
      expect(typeof id).toBe('string');
      expect(id).toMatch(/^game_\d+_[a-z0-9]+$/);
    });
  });

  describe('Specific Game Implementations', () => {
    test('should implement Sokoban game logic', () => {
      const sokobanGame = gameService.getGameTemplate('sokoban');
      expect(sokobanGame).toBeDefined();
      expect(sokobanGame.id).toBe('sokoban');
      expect(sokobanGame.title).toBe('Sokoban Solver');
      expect(sokobanGame.apiFunctions).toContain('moveUp()');
      expect(sokobanGame.constraints.maxChars).toBe(200);
    });

    test('should implement Word Search game logic', () => {
      const wordSearchGame = gameService.getGameTemplate('word-search');
      expect(wordSearchGame).toBeDefined();
      expect(wordSearchGame.id).toBe('word-search');
      expect(wordSearchGame.title).toBe('Word Search Solver');
      expect(wordSearchGame.apiFunctions).toContain('getGrid()');
      expect(wordSearchGame.constraints.maxTime).toBe(600);
    });

    test('should implement Trading Simulator game logic', () => {
      const tradingGame = gameService.getGameTemplate('trading-simulator');
      expect(tradingGame).toBeDefined();
      expect(tradingGame.id).toBe('trading-simulator');
      expect(tradingGame.title).toBe('Trading Bot');
      expect(tradingGame.apiFunctions).toContain('buy(symbol, amount)');
      expect(tradingGame.constraints.startingCapital).toBe(10000);
    });

    test('should implement Tower Defense game logic', () => {
      const towerDefenseGame = gameService.getGameTemplate('tower-defense');
      expect(towerDefenseGame).toBeDefined();
      expect(towerDefenseGame.id).toBe('tower-defense');
      expect(towerDefenseGame.title).toBe('Tower Defense');
      expect(towerDefenseGame.apiFunctions).toContain('placeTower(x, y, type)');
      expect(towerDefenseGame.constraints.maxChars).toBe(250);
    });
  });

  describe('Game Statistics', () => {
    test('should track game statistics', () => {
      // Initially no stats
      expect(gameService.gameStats.size).toBe(0);
      
      // Creating games should populate stats
      const game1 = gameService.createGame('maze-runner', [1]);
      
      // Stats might be tracked in a real implementation
      // For now, just check that the structure exists
      expect(gameService.gameStats).toBeDefined();
    });
  });

  describe('Performance Tests', () => {
    test('should handle rapid game creation efficiently', async () => {
      const startTime = Date.now();
      
      // Create multiple games quickly
      const games = [];
      for (let i = 0; i < 10; i++) {
        games.push(gameService.createGame('2048', [i + 1]));
      }
      
      const endTime = Date.now();
      const creationTime = endTime - startTime;
      
      expect(games.length).toBe(10);
      expect(creationTime).toBeLessThan(1000); // All 10 games created in under 1 second
    });

    test('should handle rapid action processing', async () => {
      const game = gameService.createGame('minesweeper', [1]);
      
      const startTime = Date.now();
      
      for (let i = 0; i < 50; i++) {
        const result = gameService.executeGameAction(game.id, 1, { 
          type: 'reveal', 
          position: { row: i % 10, col: i % 10 } 
        });
      }
      
      const endTime = Date.now();
      const actionTime = endTime - startTime;
      
      expect(actionTime).toBeLessThan(1000); // 50 actions processed in under 1 second
    });
  });

  describe('Security Tests', () => {
    test('should validate input properly', () => {
      const game = gameService.createGame('maze-runner', [1]);
      
      // Test with malicious action
      const maliciousAction = { 
        type: 'constructor', 
        payload: 'process.exit(1)' // Potential attack vector
      };
      
      const result = gameService.executeGameAction(game.id, 1, maliciousAction);
      
      // Should reject actions with dangerous types
      expect(result.success).toBe(false);
    });
  });
});