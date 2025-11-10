// backend/services/MatchStreamingService.js
const GameState = require('../models/GameState');
const BotExecutionService = require('./BotExecutionService');
const config = require('../config/config');
const LeaderboardService = require('./LeaderboardService');
const ReplayService = require('./ReplayService');

class MatchStreamingService {
  constructor(io) {
    this.io = io;
    this.activeMatches = new Map(); // Store active matches by matchId
    this.matchQueues = new Map(); // Queues for different game modes
    this.replayStorage = new Map(); // Store match replays
    this.running = false;
  }

  initialize() {
    this.io.on('connection', (socket) => {
      console.log('User connected to match streaming:', socket.id);

      // Handle match joining
      socket.on('join_match', (matchId) => {
        const match = this.activeMatches.get(matchId);
        if (match) {
          socket.join(matchId);
          // Send current game state to new viewer
          socket.emit('game_state_update', match.gameState.toSerializable());
        }
      });

      // Handle match leaving
      socket.on('leave_match', (matchId) => {
        socket.leave(matchId);
      });

      // Handle match creation request
      socket.on('create_match', (options) => {
        const matchId = this.createMatch(options);
        socket.emit('match_created', { matchId });
      });

      // Handle match watching request
      socket.on('watch_match', (matchId) => {
        socket.join(`watch_${matchId}`);
        const match = this.activeMatches.get(matchId);
        if (match) {
          socket.emit('game_state_update', match.gameState.toSerializable());
        }
      });

      socket.on('disconnect', () => {
        console.log('User disconnected from match streaming:', socket.id);
      });
    });

    this.running = true;
  }

  createMatch(options = {}) {
    const matchId = this.generateMatchId();
    const gameState = new GameState(
      options.width || config.game.arenaSize.width,
      options.height || config.game.arenaSize.height
    );

    const match = {
      id: matchId,
      gameState,
      bots: [],
      participants: [], // Track participants for leaderboards
      options,
      started: false,
      finished: false,
      startTime: null,
      endTime: null,
      spectators: 0,
      replay: [] // Store game state snapshots for replay
    };

    this.activeMatches.set(matchId, match);
    this.replayStorage.set(matchId, []);

    // Start the game loop for this match
    this.startMatchLoop(matchId);

    return matchId;
  }

  startMatchLoop(matchId) {
    const match = this.activeMatches.get(matchId);
    if (!match) return;

    const gameLoop = setInterval(() => {
      if (match.finished) {
        clearInterval(gameLoop);
        return;
      }

      // Execute bot logic and update game state
      this.updateMatchState(matchId)
        .then(() => {
          // Broadcast updated game state to all connected clients
          this.io.to(matchId).emit('game_state_update', match.gameState.toSerializable());
          this.io.to(`watch_${matchId}`).emit('game_state_update', match.gameState.toSerializable());

          // Store replay snapshot
          match.replay.push({
            tick: match.gameState.tick,
            state: match.gameState.toSerializable()
          });

          // Check for match end conditions
          if (this.checkMatchEnd(match.gameState)) {
            this.endMatch(matchId);
            clearInterval(gameLoop);
          }

          // Increment tick counter
          match.gameState.tick++;
        })
        .catch(error => {
          console.error('Error updating match state:', error);
          clearInterval(gameLoop);
          this.endMatch(matchId);
        });
    }, 1000 / config.game.tickRate); // Update based on configured tick rate
  }

  async updateMatchState(matchId) {
    const match = this.activeMatches.get(matchId);
    if (!match || match.bots.length === 0) return;

    // Execute all bots for this tick
    const botActions = await BotExecutionService.executeAllBots(
      match.bots.map(b => b.botObject),
      match.gameState
    );

    // Apply actions to game state
    botActions.forEach(({ botId, action }) => {
      if (action.action === 'moveForward') {
        this.moveBotForward(match.gameState, botId);
      } else if (action.action === 'moveBackward') {
        this.moveBotBackward(match.gameState, botId);
      } else if (action.action === 'turnLeft') {
        this.turnBotLeft(match.gameState, botId);
      } else if (action.action === 'turnRight') {
        this.turnBotRight(match.gameState, botId);
      } else if (action.action === 'shoot') {
        this.shoot(match.gameState, botId);
      } else if (action.action === 'scan') {
        this.scan(match.gameState, botId);
      }
      // Default action is 'wait' which does nothing
    });

    // Process game physics (movement, collisions, etc.)
    this.processGamePhysics(match.gameState);
  }

  moveBotForward(gameState, botId) {
    const bot = gameState.bots.find(b => b.id === botId);
    if (bot) {
      // Calculate new position based on orientation
      const rad = bot.orientation * Math.PI / 180;
      const newX = bot.x + Math.cos(rad) * 5; // Move 5 pixels per tick
      const newY = bot.y + Math.sin(rad) * 5;

      // Check boundaries
      if (newX >= 0 && newX <= gameState.width && newY >= 0 && newY <= gameState.height) {
        bot.x = newX;
        bot.y = newY;
      }
    }
  }

  moveBotBackward(gameState, botId) {
    const bot = gameState.bots.find(b => b.id === botId);
    if (bot) {
      // Calculate new position based on orientation
      const rad = bot.orientation * Math.PI / 180;
      const newX = bot.x - Math.cos(rad) * 5; // Move 5 pixels per tick backwards
      const newY = bot.y - Math.sin(rad) * 5;

      // Check boundaries
      if (newX >= 0 && newX <= gameState.width && newY >= 0 && newY <= gameState.height) {
        bot.x = newX;
        bot.y = newY;
      }
    }
  }

  turnBotLeft(gameState, botId) {
    const bot = gameState.bots.find(b => b.id === botId);
    if (bot) {
      bot.orientation = (bot.orientation - 10) % 360; // Turn 10 degrees left
      if (bot.orientation < 0) bot.orientation += 360;
    }
  }

  turnBotRight(gameState, botId) {
    const bot = gameState.bots.find(b => b.id === botId);
    if (bot) {
      bot.orientation = (bot.orientation + 10) % 360; // Turn 10 degrees right
    }
  }

  shoot(gameState, botId) {
    // Placeholder for shooting logic
    // Add projectile to game state
  }

  scan(gameState, botId) {
    // Placeholder for scanning logic
    // Update bot's knowledge of surroundings
  }

  processGamePhysics(gameState) {
    // Handle collisions, projectile movement, etc.
    // This is where the game physics would be processed
  }

  checkMatchEnd(gameState) {
    // Check if match should end (e.g., only one bot remains)
    return gameState.bots.length <= 1;
  }

  endMatch(matchId) {
    const match = this.activeMatches.get(matchId);
    if (!match) return;

    match.finished = true;
    match.endTime = new Date();

    // Determine winner
    let winnerId = null;
    if (match.gameState.bots.length === 1) {
      winnerId = match.gameState.bots[0].id;
    } else if (match.gameState.bots.length > 1) {
      // Determine winner based on score if multiple bots remain
      const winner = match.gameState.bots.reduce((prev, current) => 
        (prev.score > current.score) ? prev : current
      );
      winnerId = winner.id;
    }

    // Update game state with winner
    match.gameState.winner = winnerId;

    // Record match result in leaderboard
    LeaderboardService.recordMatchResult(
      matchId, 
      winnerId, 
      match.participants, 
      (match.endTime - match.startTime) / 1000 // duration in seconds
    );

    // Create and save replay
    try {
      const replay = ReplayService.createReplay(matchId);
      ReplayService.saveReplay(replay);
    } catch (error) {
      console.error('Error creating/saving replay:', error);
    }

    // Broadcast match end
    this.io.to(matchId).emit('match_ended', {
      winner: winnerId,
      gameState: match.gameState.toSerializable()
    });

    this.io.to(`watch_${matchId}`).emit('match_ended', {
      winner: winnerId,
      gameState: match.gameState.toSerializable()
    });

    // Store final replay
    this.replayStorage.set(matchId, match.replay);
  }

  addBotToMatch(matchId, bot, userId = null) {
    const match = this.activeMatches.get(matchId);
    if (!match) return false;

    // Add bot to match at random position
    const x = Math.random() * (match.gameState.width - 100) + 50;
    const y = Math.random() * (match.gameState.height - 100) + 50;
    
    match.gameState.addBot(bot, x, y);
    match.bots.push({ botId: bot.id, botObject: bot });

    // Track participant if userId is provided
    if (userId) {
      let participant = match.participants.find(p => p.userId === userId);
      if (!participant) {
        participant = { userId, botIds: [] };
        match.participants.push(participant);
      }
      participant.botIds.push(bot.id);
    }

    if (!match.started) {
      match.started = true;
      match.startTime = new Date();
    }

    return true;
  }

  getReplay(matchId) {
    return this.replayStorage.get(matchId);
  }

  generateMatchId() {
    return `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Cleanup method to terminate all matches
  cleanup() {
    this.activeMatches.forEach((match, matchId) => {
      clearInterval(match.intervalId);
      this.activeMatches.delete(matchId);
    });

    BotExecutionService.terminateAllWorkers();
    this.running = false;
  }
}

module.exports = MatchStreamingService;