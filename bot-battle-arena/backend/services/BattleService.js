// backend/services/BattleService.js
const MatchStreamingService = require('./MatchStreamingService');
const BotService = require('./BotService');
const GameState = require('../models/GameState');

class BattleService {
  constructor() {
    this.activeMatches = new Map();
    this.matchmakingQueue = new Map(); // Queue by game mode
    this.userSessions = new Map(); // Track user sessions
  }

  // Create a new battle match
  async createBattle(userId, botIds, options = {}) {
    // Validate user has access to these bots
    for (const botId of botIds) {
      const bot = await BotService.getBot(botId);
      if (!bot || bot.user_id !== userId) { // Changed from userId to user_id
        throw new Error(`User does not own bot ${botId}`);
      }
    }

    // Create match with MatchStreamingService
    const matchId = MatchStreamingService.createMatch({
      gameMode: options.gameMode || 'battle_royale',
      maxPlayers: options.maxPlayers || 8,
      arenaSize: options.arenaSize || { width: 800, height: 600 }
    });

    // Add user's bots to the match
    for (const botId of botIds) {
      const bot = await BotService.getBot(botId);
      if (bot) {
        MatchStreamingService.addBotToMatch(matchId, bot);
      }
    }

    // Store match info
    this.activeMatches.set(matchId, {
      id: matchId,
      creatorId: userId,
      participants: [{ userId, botIds }],
      createdAt: new Date(),
      gameMode: options.gameMode || 'battle_royale',
      status: 'waiting'
    });

    return matchId;
  }

  // Add a player to an existing match
  async joinBattle(userId, matchId, botIds) {
    const match = this.activeMatches.get(matchId);
    if (!match) {
      throw new Error('Match not found');
    }

    if (match.status !== 'waiting') {
      throw new Error('Match has already started or is full');
    }

    // Validate bots
    for (const botId of botIds) {
      const bot = await BotService.getBot(botId);
      if (!bot || bot.user_id !== userId) { // Changed from userId to user_id
        throw new Error(`User does not own bot ${botId}`);
      }
    }

    // Add player to match
    match.participants.push({ userId, botIds });
    
    // Add bots to the match
    for (const botId of botIds) {
      const bot = await BotService.getBot(botId);
      if (bot) {
        MatchStreamingService.addBotToMatch(matchId, bot);
      }
    }

    // Check if match should start (has enough players)
    if (match.participants.length >= 2) { // Minimum for a battle
      match.status = 'active';
      // The match is already running since it was created with MatchStreamingService
    }

    return { matchId, status: match.status };
  }

  // Queue player for matchmaking
  async queueForMatchmaking(userId, botIds, gameMode = 'battle_royale') {
    // Validate bots
    for (const botId of botIds) {
      const bot = await BotService.getBot(botId);
      if (!bot || bot.user_id !== userId) { // Changed from userId to user_id
        throw new Error(`User does not own bot ${botId}`);
      }
    }

    // Create player object
    const player = {
      userId,
      botIds,
      gameMode,
      queueTime: new Date()
    };

    // Add to appropriate queue
    if (!this.matchmakingQueue.has(gameMode)) {
      this.matchmakingQueue.set(gameMode, []);
    }

    this.matchmakingQueue.get(gameMode).push(player);

    // Try to form a match if there are enough players
    this.attemptMatchmaking(gameMode);

    return { message: 'Queued for matchmaking', gameMode };
  }

  // Try to form matches from the queue
  attemptMatchmaking(gameMode) {
    const queue = this.matchmakingQueue.get(gameMode) || [];
    if (queue.length < 2) return; // Need at least 2 players

    // Take first few players to form a match (e.g., up to 8 for battle royale)
    const playersForMatch = queue.splice(0, Math.min(8, queue.length));
    
    // Create a new match with these players
    const allBotIds = playersForMatch.flatMap(p => p.botIds);
    const firstPlayerId = playersForMatch[0].userId;
    
    // We'll use the first player as the "creator" for the match
    // Note: This createsBattle async but we need to handle it properly
    this.createBattleWithQueue(playersForMatch); // Changed to avoid blocking
  }

  // Helper method to create battle after async validation
  async createBattleWithQueue(playersForMatch) {
    const gameMode = playersForMatch[0].gameMode;
    const firstPlayerId = playersForMatch[0].userId;
    const firstPlayerBotIds = playersForMatch[0].botIds;
    
    // We'll use the first player as the "creator" for the match
    const matchId = await this.createBattle(firstPlayerId, firstPlayerBotIds, {
      gameMode,
      maxPlayers: 8
    });

    // Add other players to the match
    for (let i = 1; i < playersForMatch.length; i++) {
      await this.joinBattle(playersForMatch[i].userId, matchId, playersForMatch[i].botIds);
    }

    // The match should now be active
    const match = this.activeMatches.get(matchId);
    if (match) {
      match.status = 'active';
    }
  }

  // Get match information
  getMatchInfo(matchId) {
    return this.activeMatches.get(matchId) || null;
  }

  // Get user's active matches
  getUserMatches(userId) {
    return Array.from(this.activeMatches.values())
      .filter(match => 
        match.participants.some(participant => participant.userId === userId)
      );
  }

  // Get all active matches
  getActiveMatches() {
    return Array.from(this.activeMatches.values());
  }

  // Cancel a queued match request
  cancelMatchmaking(userId, gameMode) {
    const queue = this.matchmakingQueue.get(gameMode) || [];
    const index = queue.findIndex(player => player.userId === userId);
    
    if (index !== -1) {
      queue.splice(index, 1);
      return true;
    }
    
    return false;
  }

  // Register a user session
  registerUserSession(userId, socketId) {
    this.userSessions.set(userId, socketId);
  }

  // Unregister a user session
  unregisterUserSession(userId) {
    this.userSessions.delete(userId);
  }
}

module.exports = new BattleService();