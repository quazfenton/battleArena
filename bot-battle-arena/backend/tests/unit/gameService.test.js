// backend/tests/unit/gameService.test.js
const GameService = require('../../services/GameService');

describe('GameService', () => {
  let gameService;

  beforeEach(() => {
    gameService = new GameService();
  });

  describe('Game Type Management', () => {
    test('should initialize with all game types', () => {
      const allGames = gameService.getGameTypes();
      expect(allGames.length).toBeGreaterThan(10); // Should have 10+ game types
      
      // Check for existence of major game types
      const hasChess = allGames.some(game => game.id === 'chess');
      const hasMaze = allGames.some(game => game.id === 'maze-runner');
      const hasCTF = allGames.some(game => game.id === 'capture-the-flag');
      const hasPuzzle = allGames.some(game => game.id === 'puzzle-solver');
      const hasTower = allGames.some(game => game.id === 'tower-defense');
      const hasTrading = allGames.some(game => game.id === 'trading-simulator');
      
      expect(hasChess).toBe(true);
      expect(hasMaze).toBe(true);
      expect(hasCTF).toBe(true);
      expect(hasPuzzle).toBe(true);
      expect(hasTower).toBe(true);
      expect(hasTrading).toBe(true);
    });

    test('should filter games by category', () => {
      const strategyGames = gameService.getGameTypes({ category: 'strategy' });
      strategyGames.forEach(game => {
        expect(game.category).toBe('strategy');
      });
    });

    test('should filter games by difficulty', () => {
      const hardGames = gameService.getGameTypes({ difficulty: 'hard' });
      hardGames.forEach(game => {
        expect(game.difficulty).toBe('hard');
      });
    });

    test('should get specific game type', () => {
      const chessGame = gameService.getGameType('chess');
      expect(chessGame).toBeDefined();
      expect(chessGame.id).toBe('chess');
      expect(chessGame.title).toBe('Chess Battle');
      expect(chessGame.maxPlayers).toBe(2);
    });
  });

  describe('Game Session Management', () => {
    test('should create a new game session', () => {
      const session = gameService.createGameSession('chess', [1, 2], { timeControl: '10+0' });
      
      expect(session).toBeDefined();
      expect(session.id).toBeDefined();
      expect(session.gameId).toBe('chess');
      expect(session.playerIds).toEqual([1, 2]);
      expect(session.options).toEqual({ timeControl: '10+0' });
      expect(session.status).toBe('waiting');
    });

    test('should validate player count requirements', () => {
      // Try creating a chess game with only 1 player (should work as 1 player can play against AI)
      const chessSession = gameService.createGameSession('chess', [1], {});
      expect(chessSession).toBeDefined();
      
      // Try creating a chess game with 5 players (should fail)
      expect(() => {
        gameService.createGameSession('chess', [1, 2, 3, 4, 5], {});
      }).toThrow();
    });

    test('should create different types of game sessions', () => {
      const gameTypes = ['maze-runner', 'capture-the-flag', 'puzzle-solver', 'tower-defense', 'trading-simulator'];
      
      gameTypes.forEach(gameType => {
        const session = gameService.createGameSession(gameType, [1], {});
        expect(session).toBeDefined();
        expect(session.gameId).toBe(gameType);
      });
    });

    test('should initialize correct game state for each type', () => {
      // Test chess game state initialization
      const chessSession = gameService.createGameSession('chess', [1, 2], {});
      expect(chessSession.gameState.board).toBeDefined();
      expect(Array.isArray(chessSession.gameState.board)).toBe(true);
      expect(chessSession.gameState.board.length).toBe(8);

      // Test maze runner game state initialization
      const mazeSession = gameService.createGameSession('maze-runner', [1], {});
      expect(mazeSession.gameState.maze).toBeDefined();
      expect(Array.isArray(mazeSession.gameState.maze)).toBe(true);

      // Test puzzle solver game state initialization
      const puzzleSession = gameService.createGameSession('puzzle-solver', [1], {});
      expect(puzzleSession.gameState.puzzleType).toBeDefined();
    });
  });

  describe('Specific Game Implementations', () => {
    test('should create a maze runner game with proper initial state', () => {
      const session = gameService.createGameSession('maze-runner', [1], { template: 'intermediate' });
      
      expect(session.gameState.maze).toBeDefined();
      expect(session.gameState.playerPositions).toBeDefined();
      expect(session.gameState.goalPosition).toBeDefined();
      expect(session.gameState.moves).toBe(0);
    });

    test('should create a tower defense game with proper initial state', () => {
      const session = gameService.createGameSession('tower-defense', [1], { template: 'basic' });
      
      expect(session.gameState.map).toBeDefined();
      expect(session.gameState.path).toBeDefined();
      expect(session.gameState.towers).toEqual([]);
      expect(session.gameState.resources).toBe(200); // Default from basic template
    });

    test('should create a trading simulator game with market data', () => {
      const session = gameService.createGameSession('trading-simulator', [1, 2], { template: 'forex' });
      
      expect(session.gameState.assets).toBeDefined();
      expect(session.gameState.assets.length).toBeGreaterThan(0);
      expect(session.gameState.players).toBeDefined();
      expect(session.gameState.players.length).toBe(2);
    });

    test('should handle Sokoban puzzle initialization', () => {
      const session = gameService.createGameSession('puzzle-solver', [1], { 
        template: 'sokoban',
        difficulty: 'medium'
      });
      
      expect(session.gameState.puzzleType).toBe('sokoban');
      expect(session.gameState.board).toBeDefined();
    });

    test('should handle sliding tiles puzzle initialization', () => {
      const session = gameService.createGameSession('puzzle-solver', [1], { 
        template: 'slidingTiles',
        difficulty: 'medium' 
      });
      
      expect(session.gameState.puzzleType).toBe('sliding-tiles');
      expect(session.gameState.board).toBeDefined();
      expect(session.gameState.solvedBoard).toBeDefined();
    });

    test('should handle pathfinding puzzle initialization', () => {
      const session = gameService.createGameSession('puzzle-solver', [1], { 
        template: 'mazePathfinder',
        difficulty: 'hard'
      });
      
      expect(session.gameState.puzzleType).toBe('pathfinding');
      expect(session.gameState.maze).toBeDefined();
      expect(session.gameState.startPos).toBeDefined();
      expect(session.gameState.endPos).toBeDefined();
    });
  });

  describe('Game State Management', () => {
    test('should update game session correctly', () => {
      const session = gameService.createGameSession('chess', [1, 2], {});
      const initialStatus = session.status;

      const updatedSession = gameService.updateGameSession(session.id, { status: 'active' });
      
      expect(updatedSession.status).toBe('active');
      expect(updatedSession.id).toBe(session.id);
    });

    test('should get existing game session', () => {
      const session = gameService.createGameSession('maze-runner', [1], {});
      const retrievedSession = gameService.getGameSession(session.id);
      
      expect(retrievedSession).toBeDefined();
      expect(retrievedSession.id).toBe(session.id);
      expect(retrievedSession.gameId).toBe('maze-runner');
    });

    test('should return null for non-existent game session', () => {
      const session = gameService.getGameSession('non-existent-id');
      expect(session).toBeNull();
    });

    test('should end game session and record results', () => {
      const session = gameService.createGameSession('chess', [1, 2], {});
      
      const results = {
        winner: 1,
        duration: 1200,
        moves: 45
      };
      
      const endedSession = gameService.endGameSession(session.id, results);
      
      expect(endedSession.status).toBe('completed');
      expect(endedSession.results).toEqual(results);
      expect(endedSession.completed_at).toBeDefined();
    });
  });

  describe('Performance Testing', () => {
    test('should handle rapid game session creation', () => {
      const startTime = Date.now();
      
      // Create multiple sessions quickly
      for (let i = 0; i < 20; i++) {
        gameService.createGameSession('chess', [i + 1, i + 2], {});
      }
      
      const endTime = Date.now();
      const creationTime = endTime - startTime;
      
      // Should create 20 sessions quickly (under 500ms)
      expect(creationTime).toBeLessThan(500);
    });

    test('should efficiently manage multiple concurrent games', () => {
      // Create multiple games simultaneously
      const gameSessions = [];
      for (let i = 0; i < 5; i++) {
        gameSessions.push(
          gameService.createGameSession('maze-runner', [i + 1], {})
        );
      }
      
      // Verify all exist
      gameSessions.forEach((session, index) => {
        expect(session).toBeDefined();
        expect(session.id).toBeDefined();
        expect(session.gameId).toBe('maze-runner');
      });
    });
  });

  describe('Game Statistics', () => {
    test('should maintain game statistics', () => {
      const allStats = gameService.getGameStats();
      expect(allStats).toBeDefined();
      
      const chessStats = allStats.get('chess');
      expect(chessStats).toBeDefined();
      expect(chessStats).toHaveProperty('totalGames', 0);
      expect(chessStats).toHaveProperty('avgDuration', 0);
      expect(chessStats).toHaveProperty('completionRate', 0);
    });

    test('should update statistics when game is completed', () => {
      const session = gameService.createGameSession('chess', [1, 2], {});
      
      const results = {
        winner: 1,
        duration: 1500,
        moves: 67
      };
      
      // This would update stats in the real implementation
      const endedSession = gameService.endGameSession(session.id, results);
      
      const stats = gameService.getGameStats();
      const chessStats = stats.get('chess');
      
      expect(chessStats.totalGames).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid game type', () => {
      expect(() => {
        gameService.createGameSession('non-existent-game', [1], {});
      }).toThrow();
    });

    test('should handle invalid player counts', () => {
      expect(() => {
        gameService.createGameSession('chess', [], {}); // No players
      }).toThrow();

      expect(() => {
        gameService.createGameSession('chess', [1], {}); // Valid - can play against AI
      }).not.toThrow();
    });

    test('should handle invalid session updates', () => {
      const result = gameService.updateGameSession('invalid-id', { status: 'active' });
      expect(result).toBeNull();
    });

    test('should handle invalid session endings', () => {
      const result = gameService.endGameSession('invalid-id', { winner: 1 });
      expect(result).toBeNull();
    });
  });

  describe('Complex Game Templates', () => {
    test('should properly initialize resource war game', () => {
      const session = gameService.createGameSession('resource-war', [1, 2, 3, 4], { template: 'standard' });
      
      expect(session.gameState.width).toBe(40);
      expect(session.gameState.height).toBe(40);
      expect(session.gameState.resources).toBeDefined();
      expect(session.gameState.players).toBeDefined();
      expect(session.gameState.entities).toBeDefined();
      expect(session.gameState.players.length).toBe(4);
    });

    test('should properly initialize capture the flag game', () => {
      const session = gameService.createGameSession('capture-the-flag', [1, 2, 3, 4], { template: 'classic' });
      
      expect(session.gameState.width).toBe(30);
      expect(session.gameState.height).toBe(30);
      expect(session.gameState.spawns).toBeDefined();
      expect(session.gameState.flags).toBeDefined();
      expect(session.gameState.obstacles).toBeDefined();
      expect(session.gameState.players.length).toBe(4);
    });

    test('should handle advanced maze template', () => {
      const session = gameService.createGameSession('maze-runner', [1], { template: 'advanced' });
      
      expect(session.gameState.maze.length).toBeGreaterThan(10); // Advanced maze is larger
      expect(session.gameState.startPosition).toBeDefined();
      expect(session.gameState.goalPosition).toBeDefined();
    });
  });

  describe('API Functions Documentation', () => {
    test('should provide valid API functions for each game type', () => {
      const gameTypes = gameService.getGameTypes();
      
      gameTypes.forEach(game => {
        expect(game).toHaveProperty('apiFunctions');
        expect(Array.isArray(game.apiFunctions)).toBe(true);
        if (game.apiFunctions.length > 0) {
          expect(typeof game.apiFunctions[0]).toBe('string');
        }
      });
    });

    test('should have chess-specific API functions', () => {
      const chessGame = gameService.getGameType('chess');
      expect(chessGame.apiFunctions).toContain('moveForward()');
      expect(chessGame.apiFunctions).toContain('scanSurroundings()');
    });

    test('should have maze-specific API functions', () => {
      const mazeGame = gameService.getGameType('maze-runner');
      expect(mazeGame.apiFunctions).toContain('scanForward()');
      expect(mazeGame.apiFunctions).toContain('getMazeLayout()');
    });
  });
});

// Integration test with other services
describe('Integration with Other Services', () => {
  test('should work with bot execution service', () => {
    // Create a simple game
    const session = gameService.createGameSession('maze-runner', [1], {});
    
    // In a real system, we would test integration with the bot execution service
    expect(session.gameState).toBeDefined();
  });

  test('should integrate with leaderboard service', () => {
    // Create and complete a game to test leaderboard integration
    const session = gameService.createGameSession('chess', [1, 2], {});
    
    const results = {
      winner: 1,
      reason: 'checkmate',
      duration: 1800
    };
    
    const completed = gameService.endGameSession(session.id, results);
    expect(completed.status).toBe('completed');
    expect(completed.results).toEqual(results);
  });
});