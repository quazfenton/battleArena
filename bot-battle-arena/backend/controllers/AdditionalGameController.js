// backend/controllers/AdditionalGameController.js
const AdditionalGame = require('../models/AdditionalGame');
const GameService = require('../services/GameService');

class AdditionalGameController {
  // Create a new game
  async createGame(req, res) {
    try {
      const { gameType, playerIds, options } = req.body;
      
      if (!gameType || !playerIds || !Array.isArray(playerIds) || playerIds.length < 1) {
        return res.status(400).json({ 
          error: 'Game type and at least one player ID are required' 
        });
      }
      
      const game = GameService.createGame(gameType, playerIds, options);
      
      res.status(201).json({
        success: true,
        game: {
          id: game.gameId,
          type: game.gameType,
          players: [game.player1Id, game.player2Id].filter(Boolean),
          status: game.gameState.status,
          createdAt: game.createdAt
        }
      });
    } catch (error) {
      res.status(400).json({ 
        error: error.message 
      });
    }
  }

  // Get game by ID
  async getGame(req, res) {
    try {
      const { gameId } = req.params;
      const game = GameService.getGame(gameId);
      
      if (!game) {
        return res.status(404).json({ 
          error: 'Game not found' 
        });
      }
      
      const userId = req.user?.id; // Assuming authentication middleware sets req.user
      const gameState = userId ? game.getPlayerState(userId) : game.getPublicState();
      
      res.json({
        success: true,
        game: gameState
      });
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }

  // Get all active games
  async getActiveGames(req, res) {
    try {
      const { gameType, player } = req.query;
      
      let games = GameService.getActiveGames();
      
      if (gameType) {
        games = games.filter(game => game.gameType === gameType);
      }
      
      if (player) {
        games = games.filter(game => 
          game.player1Id === player || game.player2Id === player
        );
      }
      
      res.json({
        success: true,
        games: games.map(game => game.getPublicState())
      });
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }

  // Make a move in a game
  async makeMove(req, res) {
    try {
      const { gameId } = req.params;
      const { playerId, action } = req.body;
      
      if (!playerId || !action) {
        return res.status(400).json({ 
          error: 'Player ID and action are required' 
        });
      }
      
      const result = GameService.makeMove(gameId, playerId, action);
      
      if (result.success) {
        res.json({
          success: true,
          result
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error
        });
      }
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }

  // Get available game types
  async getGameTypes(req, res) {
    try {
      const gameTypes = GameService.getAvailableGameTypes();
      
      res.json({
        success: true,
        gameTypes
      });
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }

  // Get game statistics
  async getGameStats(req, res) {
    try {
      const { gameType } = req.params;
      
      const stats = GameService.getGameStats(gameType);
      
      res.json({
        success: true,
        stats
      });
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }

  // Get player's active games
  async getPlayerGames(req, res) {
    try {
      const { playerId } = req.params;
      
      const games = GameService.getGamesByPlayer(playerId);
      
      res.json({
        success: true,
        games: games.map(game => game.getPublicState())
      });
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }

  // Join a game
  async joinGame(req, res) {
    try {
      const { gameId } = req.params;
      const { playerId } = req.body;
      
      const game = GameService.getGame(gameId);
      if (!game) {
        return res.status(404).json({ error: 'Game not found' });
      }
      
      // Check if game allows more players
      const template = GameService.getGameTemplate(game.gameType);
      if (!template) {
        return res.status(400).json({ error: 'Invalid game type' });
      }
      
      // For 2+ player games, check if slots are available
      const playerCount = [game.player1Id, game.player2Id].filter(Boolean).length;
      if (playerCount >= template.maxPlayers) {
        return res.status(400).json({ error: 'Game is full' });
      }
      
      // Add player to game
      if (!game.player1Id) {
        game.player1Id = playerId;
      } else if (!game.player2Id) {
        game.player2Id = playerId;
      }
      // For 3+ player games, we'd need to add more player slots
      
      res.json({
        success: true,
        game: game.getPublicState()
      });
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }

  // Leave a game
  async leaveGame(req, res) {
    try {
      const { gameId, playerId } = req.params;
      
      const game = GameService.getGame(gameId);
      if (!game) {
        return res.status(404).json({ error: 'Game not found' });
      }
      
      // Check if player is in game
      if (game.player1Id === playerId) {
        game.player1Id = null;
        // If no players left, remove game
        if (!game.player1Id && !game.player2Id) {
          GameService.activeGames.delete(gameId);
        }
      } else if (game.player2Id === playerId) {
        game.player2Id = null;
        // If no players left, remove game
        if (!game.player1Id && !game.player2Id) {
          GameService.activeGames.delete(gameId);
        }
      } else {
        return res.status(400).json({ error: 'Player not in game' });
      }
      
      res.json({
        success: true,
        message: 'Successfully left game'
      });
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }

  // Forfeit a game
  async forfeitGame(req, res) {
    try {
      const { gameId, playerId } = req.params;
      
      const game = GameService.getGame(gameId);
      if (!game) {
        return res.status(404).json({ error: 'Game not found' });
      }
      
      // Check if player is in game
      if (game.player1Id === playerId || game.player2Id === playerId) {
        // Set the other player as winner
        const winnerId = game.player1Id === playerId ? game.player2Id : game.player1Id;
        game.gameState.status = 'completed';
        game.gameState.winner = winnerId;
        game.gameState.result_reason = 'opponent_forfeited';
        
        res.json({
          success: true,
          game: game.getPublicState()
        });
      } else {
        return res.status(400).json({ error: 'Player not in game' });
      }
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }

  // Get game leaderboard
  async getLeaderboard(req, res) {
    try {
      const { gameType } = req.params;
      const limit = parseInt(req.query.limit) || 10;
      
      // In a real implementation, we'd fetch leaderboard data from the database
      // For now, we'll return a mock leaderboard based on game stats
      const gameStats = GameService.getGameStats(gameType);
      
      // This would normally come from database queries
      const leaderboard = [
        { rank: 1, userId: 'user1', username: 'AlphaBot', wins: 24, rating: 1850 },
        { rank: 2, userId: 'user2', username: 'BetaBot', wins: 21, rating: 1760 },
        { rank: 3, userId: 'user3', username: 'GammaBot', wins: 19, rating: 1720 },
        { rank: 4, userId: 'user4', username: 'DeltaBot', wins: 17, rating: 1680 },
        { rank: 5, userId: 'user5', username: 'EpsilonBot', wins: 15, rating: 1640 }
      ];
      
      res.json({
        success: true,
        leaderboard: leaderboard.slice(0, limit),
        gameType,
        totalPlayers: 150 // This would come from DB in real implementation
      });
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }
}

module.exports = new AdditionalGameController();