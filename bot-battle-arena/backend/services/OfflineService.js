// backend/services/OfflineService.js
const BotService = require('./BotService');
const MatchStreamingService = require('./MatchStreamingService');
const GameState = require('../models/GameState');
const BotExecutionService = require('./BotExecutionService');
const config = require('../config/config');

class OfflineService {
  constructor() {
    this.activeOfflineSessions = new Map(); // Store active offline sessions
    this.offlineBots = []; // Predefined offline bots
    this.initOfflineBots();
  }

  // Initialize some default offline bots for casual gameplay
  initOfflineBots() {
    // Define some basic offline bot strategies
    this.offlineBots = [
      {
        id: 'offline_basic_1',
        name: 'Basic Bot',
        code: `
// Simple bot that moves forward and occasionally turns
if (Math.random() > 0.8) {
  return turnRight();
}
return moveForward();
        `,
        difficulty: 'easy'
      },
      {
        id: 'offline_aggressive_1',
        name: 'Aggressive Bot',
        code: `
// Aggressive bot that tries to get close to other bots
const visibleBots = getVisibleBots(150);
if (visibleBots.length > 0) {
  // If I see another bot, try to move toward it
  return moveForward();
} else {
  // Otherwise wander around
  return Math.random() > 0.7 ? turnRight() : moveForward();
}
        `,
        difficulty: 'medium'
      },
      {
        id: 'offline_evasive_1',
        name: 'Evasive Bot',
        code: `
// Bot that tries to avoid other bots
const visibleBots = getVisibleBots(100);
if (visibleBots.length > 0) {
  // If I see another bot, try to run away
  return moveBackward();
} else {
  // Otherwise move randomly
  return Math.random() > 0.8 ? turnLeft() : moveForward();
}
        `,
        difficulty: 'medium'
      },
      {
        id: 'offline_advanced_1',
        name: 'Advanced Bot',
        code: `
// More complex bot with strategy
const myState = getMyState();
const visibleBots = getVisibleBots(150);

if (visibleBots.length > 0) {
  // If I see other bots, approach them
  const closestBot = visibleBots[0]; // Simplified: just target the first one
  return moveForward();
} else {
  // Explore randomly otherwise
  return Math.random() > 0.9 ? turnRight() : moveForward();
}
        `,
        difficulty: 'hard'
      }
    ];
  }

  // Get available offline bots filtered by difficulty
  getOfflineBots(difficulty = null) {
    if (difficulty) {
      return this.offlineBots.filter(bot => bot.difficulty === difficulty);
    }
    return this.offlineBots;
  }

  // Start an offline session against public bots
  startOfflineSession(userId, userBotIds, options = {}) {
    // Validate user bots
    for (const botId of userBotIds) {
      const bot = BotService.getBot(botId);
      if (!bot || bot.userId !== userId) {
        throw new Error(`User does not own bot ${botId}`);
      }
    }

    // Determine opponent difficulty and select offline bots
    const difficulty = options.difficulty || 'easy';
    const opponentBots = this.getRandomOfflineBots(1, difficulty); // 1 opponent by default
    
    // Create a new match for offline play
    const matchId = MatchStreamingService.createMatch({
      gameMode: 'offline',
      maxPlayers: 2,
      arenaSize: options.arenaSize || { width: 800, height: 600 }
    });

    // Add user's bots to the match
    userBotIds.forEach(botId => {
      const bot = BotService.getBot(botId);
      if (bot) {
        MatchStreamingService.addBotToMatch(matchId, bot);
      }
    });

    // Add offline opponent bots to the match
    opponentBots.forEach(offlineBot => {
      MatchStreamingService.addBotToMatch(matchId, {
        id: offlineBot.id,
        name: offlineBot.name,
        code: offlineBot.code,
        language: 'javascript'
      });
    });

    // Store session info
    this.activeOfflineSessions.set(matchId, {
      userId,
      userBotIds,
      opponentBots: opponentBots.map(b => b.id),
      difficulty,
      startTime: new Date(),
      status: 'active'
    });

    return {
      matchId,
      message: 'Offline session started',
      opponents: opponentBots.map(b => ({ id: b.id, name: b.name }))
    };
  }

  // Get random offline bots based on difficulty
  getRandomOfflineBots(count, difficulty = null) {
    let availableBots = this.offlineBots;
    
    if (difficulty) {
      availableBots = this.offlineBots.filter(bot => 
        bot.difficulty === difficulty
      );
    }
    
    // Shuffle and take first 'count' bots
    const shuffled = [...availableBots].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  // Get offline session info
  getOfflineSession(sessionId) {
    return this.activeOfflineSessions.get(sessionId);
  }

  // Get all available difficulties
  getAvailableDifficulties() {
    const difficulties = [...new Set(this.offlineBots.map(bot => bot.difficulty))];
    return difficulties;
  }

  // Create a practice match against a specific offline bot
  createPracticeMatch(userId, userBotId, opponentBotId) {
    const userBot = BotService.getBot(userBotId);
    if (!userBot || userBot.userId !== userId) {
      throw new Error(`User does not own bot ${userBotId}`);
    }

    const opponentBot = this.offlineBots.find(b => b.id === opponentBotId);
    if (!opponentBot) {
      throw new Error(`Offline bot ${opponentBotId} not found`);
    }

    // Create a new match for practice
    const matchId = MatchStreamingService.createMatch({
      gameMode: 'practice',
      maxPlayers: 2,
      arenaSize: { width: 600, height: 400 } // Smaller arena for practice
    });

    // Add user's bot
    MatchStreamingService.addBotToMatch(matchId, userBot);

    // Add offline opponent bot
    MatchStreamingService.addBotToMatch(matchId, {
      id: opponentBot.id,
      name: opponentBot.name,
      code: opponentBot.code,
      language: 'javascript'
    });

    // Store session info
    this.activeOfflineSessions.set(matchId, {
      userId,
      userBotIds: [userBotId],
      opponentBots: [opponentBotId],
      difficulty: opponentBot.difficulty,
      startTime: new Date(),
      status: 'active',
      type: 'practice'
    });

    return {
      matchId,
      message: 'Practice match created',
      opponent: { id: opponentBot.id, name: opponentBot.name }
    };
  }

  // End an offline session
  endOfflineSession(sessionId) {
    const session = this.activeOfflineSessions.get(sessionId);
    if (!session) {
      throw new Error(`Offline session ${sessionId} not found`);
    }

    // For now, we just remove the session
    // In a real implementation, we might record results
    this.activeOfflineSessions.delete(sessionId);
    return { message: 'Offline session ended' };
  }
}

module.exports = new OfflineService();