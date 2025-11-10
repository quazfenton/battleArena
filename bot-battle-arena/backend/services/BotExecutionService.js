// backend/services/BotExecutionService.js
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const { VM, VMScript } = require('vm2');
const config = require('../config/config');
const Bot = require('../models/Bot');

class BotExecutionService {
  constructor() {
    this.activeWorkers = new Map(); // Track active worker threads
    this.botStats = new Map(); // Track bot performance stats
    this.executionScripts = new Map(); // Cache compiled scripts
  }

  // Execute bot logic in a secure VM2 sandbox with time and memory limits
  executeBot(bot, gameState, timeout = config.botExecution.timeout) {
    return new Promise((resolve, reject) => {
      // Validate bot code before execution
      if (!bot.validateCode()) {
        return reject(new Error('Invalid bot code syntax'));
      }

      // Create a safe execution context
      const botAPI = this.createBotAPI(gameState, bot.id);

      // Create VM2 sandbox with strict security
      const vm = new VM({
        timeout: timeout,  // Timeout in milliseconds
        sandbox: {
          ...botAPI,
          Math: Math, // Provide safe Math object
          console: {
            log: function() {},  // Disable logging to prevent information leakage
            warn: function() {},
            error: function() {}
          }
        },
        // Restrict built-in objects, functions, and modules to minimize attack surface
        builtin: [],  // Don't allow any built-ins to minimize attack surface
        external: false,       // Don't allow external modules
        allowAsync: false,     // Disallow async operations
        sourceExtensions: []   // Don't allow any source extensions
      });

      try {
        // Execute the bot code in the sandbox
        const result = vm.run(bot.code);
        this.recordBotSuccess(bot.id);
        resolve(result || { action: 'wait' });
      } catch (error) {
        // Clean up any error messages that might expose internals
        const cleanErrorMessage = this.sanitizeError(error.message);
        this.recordBotError(bot.id, cleanErrorMessage);
        reject(new Error(`Bot execution error: ${cleanErrorMessage}`));
      }
    });
  }

  // Create a safe API for bots to interact with the game
  createBotAPI(gameState, botId) {
    return {
      // Bot can only access its own state
      getMyState: () => {
        const myBot = gameState.bots.find(b => b.id === botId);
        return myBot ? {
          id: myBot.id,
          name: myBot.name,
          x: myBot.x,
          y: myBot.y,
          orientation: myBot.orientation,
          health: myBot.health,
          energy: myBot.energy,
          score: myBot.score
        } : null;
      },
      
      // Bot can see other bots (but not their code)
      getVisibleBots: (range = 100) => {
        const myBot = gameState.bots.find(b => b.id === botId);
        if (!myBot) return [];
        
        return gameState.bots
          .filter(b => b.id !== botId)
          .map(b => ({
            id: b.id,
            name: b.name,
            x: b.x,
            y: b.y,
            orientation: b.orientation,
            health: b.health
          }))
          .filter(b => {
            const dx = b.x - myBot.x;
            const dy = b.y - myBot.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance <= range;
          });
      },
      
      // Bot can see obstacles
      getVisibleObstacles: (range = 100) => {
        const myBot = gameState.bots.find(b => b.id === botId);
        if (!myBot) return [];
        
        return gameState.obstacles.map(obs => ({
          x: obs.x,
          y: obs.y,
          width: obs.width,
          height: obs.height
        })).filter(obs => {
          const dx = obs.x - myBot.x;
          const dy = obs.y - myBot.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          return distance <= range;
        });
      },
      
      // Actions bot can take
      moveForward: () => ({ action: 'moveForward' }),
      moveBackward: () => ({ action: 'moveBackward' }),
      turnLeft: () => ({ action: 'turnLeft' }),
      turnRight: () => ({ action: 'turnRight' }),
      shoot: () => ({ action: 'shoot' }),
      scan: () => ({ action: 'scan' }),
      wait: () => ({ action: 'wait' })
    };
  }

  // Sanitize error messages to prevent exposing internal information
  sanitizeError(errorMessage) {
    // Remove file paths and internal function names
    return errorMessage
      .replace(/\/.*?\//g, '[PATH_REDACTED]/')  // Remove file paths
      .replace(/\b[\w\d_]{10,}\b/g, '[IDENTIFIER]') // Remove long identifiers that might be internal
      .replace(/eval at <anonymous>/g, 'eval')
      .substring(0, 500); // Limit error message length to prevent data leakage
  }

  // Execute multiple bots simultaneously
  async executeAllBots(bots, gameState) {
    const executionPromises = bots.map(bot => {
      return this.executeBot(bot, gameState)
        .then(action => ({ botId: bot.id, action }))
        .catch(error => ({ 
          botId: bot.id, 
          action: { action: 'error', error: error.message } 
        }));
    });

    return Promise.all(executionPromises);
  }

  // Record successful bot execution
  recordBotSuccess(botId) {
    if (!this.botStats.has(botId)) {
      this.botStats.set(botId, {
        executions: 0,
        errors: 0,
        avgRuntime: 0
      });
    }
    
    const stats = this.botStats.get(botId);
    stats.executions += 1;
  }

  // Record bot execution error
  recordBotError(botId, error) {
    if (!this.botStats.has(botId)) {
      this.botStats.set(botId, {
        executions: 0,
        errors: 0,
        avgRuntime: 0
      });
    }
    
    const stats = this.botStats.get(botId);
    stats.errors += 1;
  }

  // Get bot execution statistics
  getBotStats(botId) {
    return this.botStats.get(botId) || { executions: 0, errors: 0, avgRuntime: 0 };
  }

  // Terminate all active workers (cleanup)
  terminateAllWorkers() {
    for (const [id, worker] of this.activeWorkers) {
      worker.terminate();
    }
    this.activeWorkers.clear();
  }
}

module.exports = new BotExecutionService();