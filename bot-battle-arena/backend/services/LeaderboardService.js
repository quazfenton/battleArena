// backend/services/LeaderboardService.js
const MatchStreamingService = require('./MatchStreamingService');
const BotService = require('./BotService');

class LeaderboardService {
  constructor() {
    this.matchesHistory = []; // Store completed matches
    this.playerStats = new Map(); // Store player statistics
    this.botStats = new Map(); // Store bot statistics
  }

  // Record a completed match for leaderboard/stats
  recordMatchResult(matchId, winnerId, participants, duration) {
    const matchData = {
      matchId,
      winnerId,
      participants,
      duration,
      timestamp: new Date()
    };

    this.matchesHistory.push(matchData);

    // Update player and bot stats
    participants.forEach(participant => {
      participant.botIds.forEach(botId => {
        this.updateBotStats(botId, 
          botId === winnerId, 
          participant.userId
        );
      });
    });
  }

  // Update bot statistics
  updateBotStats(botId, isWinner, userId) {
    if (!this.botStats.has(botId)) {
      this.botStats.set(botId, {
        wins: 0,
        losses: 0,
        matches: 0,
        userId: userId,
        winRate: 0,
        lastPlayed: new Date()
      });
    }

    const stats = this.botStats.get(botId);
    stats.matches += 1;
    stats.lastPlayed = new Date();

    if (isWinner) {
      stats.wins += 1;
    } else {
      stats.losses += 1;
    }

    stats.winRate = (stats.wins / stats.matches) * 100;
  }

  // Get global leaderboard
  getGlobalLeaderboard(limit = 10) {
    const botStatsArray = Array.from(this.botStats.entries())
      .map(([botId, stats]) => ({ botId, ...stats }));

    // Sort by win rate and matches played
    return botStatsArray
      .sort((a, b) => {
        // Primary sort: win rate
        if (b.winRate !== a.winRate) {
          return b.winRate - a.winRate;
        }
        // Secondary sort: total matches (more matches = more reliable stat)
        return b.matches - a.matches;
      })
      .slice(0, limit);
  }

  // Get leaderboard for a specific user
  getUserLeaderboard(userId, limit = 10) {
    const userBots = Array.from(this.botStats.entries())
      .filter(([botId, stats]) => stats.userId === userId)
      .map(([botId, stats]) => ({ botId, ...stats }));

    return userBots
      .sort((a, b) => b.winRate - a.winRate)
      .slice(0, limit);
  }

  // Get bot performance over time
  getBotPerformance(botId) {
    // Find all matches where this bot participated
    const botMatches = this.matchesHistory.filter(match => 
      match.participants.some(participant => 
        participant.botIds.includes(botId)
      )
    );

    // Calculate performance metrics
    const totalMatches = botMatches.length;
    const wins = botMatches.filter(match => match.winnerId === botId).length;
    const winRate = totalMatches > 0 ? (wins / totalMatches) * 100 : 0;

    // Calculate average match duration when bot participated
    const avgDuration = botMatches.length > 0 
      ? botMatches.reduce((sum, match) => sum + match.duration, 0) / botMatches.length
      : 0;

    // Get recent matches (last 10)
    const recentMatches = botMatches.slice(-10).reverse();

    return {
      botId,
      totalMatches,
      wins,
      losses: totalMatches - wins,
      winRate,
      avgDuration,
      recentMatches
    };
  }

  // Get match history
  getMatchHistory(limit = 20, offset = 0) {
    return this.matchesHistory
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(offset, offset + limit);
  }

  // Get recent matches for a specific bot
  getBotMatchHistory(botId, limit = 10) {
    return this.matchesHistory
      .filter(match => 
        match.participants.some(participant => 
          participant.botIds.includes(botId)
        )
      )
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }
  
  // Add chess-specific functionality
  // Add chess game result
  addChessGameResult(player1Id, player2Id, winnerId, gameInfo) {
    // Record chess game result for leaderboards
    const gameData = {
      gameType: 'chess',
      players: [player1Id, player2Id],
      winner: winnerId,
      timestamp: new Date(),
      eloChange: gameInfo.eloChange || { [player1Id]: 0, [player2Id]: 0 },
      duration: gameInfo.duration,
      moves: gameInfo.moves,
      termination: gameInfo.termination // checkmate, resignation, draw, etc.
    };
    
    // Update player stats
    this.updatePlayerChessStats(player1Id, player2Id, winnerId, gameData);
  }
  
  // Update player chess statistics
  updatePlayerChessStats(player1Id, player2Id, winnerId, gameData) {
    // Initialize player stats if not present
    if (!this.playerStats.has(player1Id)) {
      this.playerStats.set(player1Id, {
        chess: {
          wins: 0,
          losses: 0,
          draws: 0,
          gamesPlayed: 0,
          rating: 1200, // Starting rating
          peakRating: 1200,
          games: []
        }
      });
    }
    
    if (!this.playerStats.has(player2Id)) {
      this.playerStats.set(player2Id, {
        chess: {
          wins: 0,
          losses: 0,
          draws: 0,
          gamesPlayed: 0,
          rating: 1200, // Starting rating
          peakRating: 1200,
          games: []
        }
      });
    }
    
    // Update stats for player 1
    const p1Stats = this.playerStats.get(player1Id).chess;
    p1Stats.gamesPlayed++;
    if (winnerId === player1Id) {
      p1Stats.wins++;
    } else if (winnerId === player2Id) {
      p1Stats.losses++;
    } else {
      p1Stats.draws++; // Draw
    }
    
    if (gameData.eloChange && gameData.eloChange[player1Id]) {
      p1Stats.rating += gameData.eloChange[player1Id];
      if (p1Stats.rating > p1Stats.peakRating) {
        p1Stats.peakRating = p1Stats.rating;
      }
    }
    p1Stats.games.push(gameData);
    
    // Update stats for player 2
    const p2Stats = this.playerStats.get(player2Id).chess;
    p2Stats.gamesPlayed++;
    if (winnerId === player2Id) {
      p2Stats.wins++;
    } else if (winnerId === player1Id) {
      p2Stats.losses++;
    } else {
      p2Stats.draws++; // Draw
    }
    
    if (gameData.eloChange && gameData.eloChange[player2Id]) {
      p2Stats.rating += gameData.eloChange[player2Id];
      if (p2Stats.rating > p2Stats.peakRating) {
        p2Stats.peakRating = p2Stats.rating;
      }
    }
    p2Stats.games.push(gameData);
  }
  
  // Get chess leaderboard
  getChessLeaderboard(limit = 50) {
    const allPlayers = Array.from(this.playerStats.entries());
    
    const chessPlayers = allPlayers
      .filter(([id, stats]) => stats.chess) // Only players who have played chess
      .map(([id, stats]) => ({
        playerId: id,
        username: stats.username || `Player-${id.substring(0, 8)}`,
        rating: stats.chess.rating,
        wins: stats.chess.wins,
        losses: stats.chess.losses,
        draws: stats.chess.draws,
        totalGames: stats.chess.gamesPlayed,
        winRate: stats.chess.wins / Math.max(stats.chess.gamesPlayed, 1) * 100,
        peakRating: stats.chess.peakRating
      }))
      .sort((a, b) => b.rating - a.rating) // Sort by rating descending
      .slice(0, limit);
    
    return chessPlayers;
  }
  
  // Get player chess stats
  getPlayerChessStats(playerId) {
    const stats = this.playerStats.get(playerId);
    if (!stats || !stats.chess) {
      return null;
    }
    
    return {
      ...stats.chess,
      playerId,
      username: stats.username || `Player-${playerId.substring(0, 8)}`,
      winRate: stats.chess.wins / Math.max(stats.chess.gamesPlayed, 1) * 100
    };
  }
}

module.exports = new LeaderboardService();