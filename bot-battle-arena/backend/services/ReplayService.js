// backend/services/ReplayService.js
const MatchStreamingService = require('./MatchStreamingService');
const fs = require('fs').promises;
const path = require('path');

class ReplayService {
  constructor() {
    this.replayStorage = new Map(); // Store active replays
    this.replayDirectory = path.join(__dirname, '../../replays'); // Directory for saved replays
  }

  // Create a replay from a completed match
  createReplay(matchId) {
    const replayData = MatchStreamingService.getReplay(matchId);
    if (!replayData) {
      throw new Error(`Replay data not found for match ${matchId}`);
    }

    const replay = {
      matchId,
      data: replayData,
      createdAt: new Date(),
      metadata: {
        duration: replayData.length,
        participants: [], // Would be populated with actual participant info
        winner: null, // Would be populated from match result
      }
    };

    this.replayStorage.set(matchId, replay);
    return replay;
  }

  // Get a replay by match ID
  getReplay(matchId) {
    return this.replayStorage.get(matchId);
  }

  // Save replay to persistent storage
  async saveReplay(replay) {
    try {
      // Ensure replay directory exists
      await fs.mkdir(this.replayDirectory, { recursive: true });
      
      const filePath = path.join(this.replayDirectory, `${replay.matchId}.json`);
      await fs.writeFile(filePath, JSON.stringify(replay, null, 2));
      
      return filePath;
    } catch (error) {
      console.error('Error saving replay:', error);
      throw error;
    }
  }

  // Load replay from persistent storage
  async loadReplay(matchId) {
    try {
      const filePath = path.join(this.replayDirectory, `${matchId}.json`);
      const data = await fs.readFile(filePath, 'utf8');
      const replay = JSON.parse(data);
      
      this.replayStorage.set(matchId, replay);
      return replay;
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error(`Replay file not found for match ${matchId}`);
      }
      console.error('Error loading replay:', error);
      throw error;
    }
  }

  // Analyze a replay for insights
  analyzeReplay(matchId) {
    const replay = this.getReplay(matchId);
    if (!replay) {
      throw new Error(`Replay not found for match ${matchId}`);
    }

    const analysis = {
      matchId: replay.matchId,
      totalTicks: replay.data.length,
      participantAnalysis: {}, // Will contain analysis per bot
      events: [], // Notable events in the match
      keyMetrics: {}
    };

    // Analyze each tick in the replay
    for (let i = 0; i < replay.data.length; i++) {
      const tickData = replay.data[i];
      
      // Analyze each bot's state
      tickData.bots.forEach(bot => {
        if (!analysis.participantAnalysis[bot.id]) {
          analysis.participantAnalysis[bot.id] = {
            name: bot.name,
            maxHealth: 0,
            minHealth: 100,
            totalDamageTaken: 0,
            maxScore: 0,
            movementDistance: 0,
            actions: []
          };
        }

        const botAnalysis = analysis.participantAnalysis[bot.id];
        
        // Track health changes
        if (bot.health > botAnalysis.maxHealth) botAnalysis.maxHealth = bot.health;
        if (bot.health < botAnalysis.minHealth) botAnalysis.minHealth = bot.health;
        
        // Track score
        if (bot.score > botAnalysis.maxScore) botAnalysis.maxScore = bot.score;
      });

      // Look for notable events (sudden health drops = damage, high activity = many actions, etc.)
      // This is a simplified analysis - could be expanded significantly
    }

    // Calculate key metrics
    const totalBots = Object.keys(analysis.participantAnalysis).length;
    analysis.keyMetrics = {
      averageMatchDuration: replay.data.length / 60, // Assuming 60fps
      totalBots,
      botsPerMatch: totalBots
    };

    return analysis;
  }

  // Get replay summary
  getReplaySummary(matchId) {
    const replay = this.getReplay(matchId);
    if (!replay) {
      throw new Error(`Replay not found for match ${matchId}`);
    }

    return {
      matchId: replay.matchId,
      duration: replay.data.length,
      createdAt: replay.createdAt,
      participantCount: replay.metadata.participants.length || 0
    };
  }

  // Get all available replays
  getAllReplays() {
    return Array.from(this.replayStorage.entries()).map(([id, replay]) => ({
      matchId: id,
      duration: replay.data.length,
      createdAt: replay.createdAt,
      participantCount: replay.metadata.participants.length || 0
    }));
  }

  // Get replays by user
  getReplaysByUser(userId) {
    // In a real implementation, replays would be associated with users
    // For now, return all replays
    return this.getAllReplays();
  }

  // Generate highlights from a replay
  generateHighlights(matchId, maxHighlights = 5) {
    const replay = this.getReplay(matchId);
    if (!replay) {
      throw new Error(`Replay not found for match ${matchId}`);
    }

    // Simple highlight generation based on state changes
    // In a real implementation, this would be more sophisticated
    const highlights = [];
    
    for (let i = 0; i < replay.data.length; i += Math.floor(replay.data.length / maxHighlights)) {
      const state = replay.data[i];
      highlights.push({
        tick: i,
        timestamp: i / 60, // Assuming 60fps
        stateSnapshot: {
          botCount: state.bots.length,
          avgHealth: state.bots.length > 0 
            ? state.bots.reduce((sum, bot) => sum + bot.health, 0) / state.bots.length 
            : 0,
          avgScore: state.bots.length > 0 
            ? state.bots.reduce((sum, bot) => sum + bot.score, 0) / state.bots.length 
            : 0
        }
      });
    }

    return highlights;
  }
}

module.exports = new ReplayService();