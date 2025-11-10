// backend/services/BombermanGameService.js
const BotExecutionService = require('./BotExecutionService');

class BombermanGameService {
  constructor() {
    this.activeGames = new Map(); // Track active Bomberman games
    this.gameTemplates = new Map(); // Store game templates/mazes
    
    this.initGameTemplates();
  }

  // Initialize default Bomberman game templates
  initGameTemplates() {
    // Standard Bomberman maze template (11x11)
    const standardMaze = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 2, 0, 2, 0, 2, 0, 0, 1],
      [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
      [1, 0, 2, 0, 0, 0, 0, 0, 2, 0, 1],
      [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
      [1, 0, 0, 2, 0, 0, 0, 2, 0, 0, 1],
      [1, 2, 1, 2, 1, 0, 1, 2, 1, 2, 1],
      [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1],
      [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
      [1, 0, 2, 0, 0, 0, 0, 0, 2, 0, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ];
    
    this.gameTemplates.set('standard', {
      id: 'standard',
      name: 'Standard Bomberman',
      maze: standardMaze,
      description: 'Classic Bomberman maze with destructible blocks',
      maxPlayers: 4,
      minPlayers: 2,
      duration: 300, // 5 minutes
      powerUps: ['bomb_up', 'fire_up', 'speed_up']
    });
    
    // Tournament Bomberman maze (13x13)
    const tournamentMaze = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 2, 0, 0, 2, 0, 0, 2, 0, 0, 1],
      [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
      [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 1],
      [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
      [1, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 1],
      [1, 2, 1, 2, 1, 0, 1, 0, 1, 2, 1, 2, 1],
      [1, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 1],
      [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
      [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 1],
      [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
      [1, 0, 0, 2, 0, 0, 2, 0, 0, 2, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ];
    
    this.gameTemplates.set('tournament', {
      id: 'tournament',
      name: 'Tournament Bomberman',
      maze: tournamentMaze,
      description: 'Larger maze for tournament play',
      maxPlayers: 4,
      minPlayers: 2,
      duration: 420, // 7 minutes
      powerUps: ['bomb_up', 'fire_up', 'speed_up', 'remote_detonator']
    });
    
    // Battle Royale Bomberman (15x15)
    const battleRoyaleMaze = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 1],
      [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
      [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 1],
      [1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1],
      [1, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1],
      [1, 2, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 2, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 2, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 2, 1],
      [1, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1],
      [1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1],
      [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 1],
      [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
      [1, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ];
    
    this.gameTemplates.set('battle_royale', {
      id: 'battle_royale',
      name: 'Battle Royale Bomberman',
      maze: battleRoyaleMaze,
      description: 'Large maze for battle royale mode',
      maxPlayers: 8,
      minPlayers: 4,
      duration: 600, // 10 minutes
      powerUps: ['bomb_up', 'fire_up', 'speed_up', 'remote_detonator', 'skull']
    });
  }

  // Create a new Bomberman game session
  createGame(playerIds, options = {}) {
    const templateId = options.templateId || 'standard';
    const template = this.gameTemplates.get(templateId);
    
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }
    
    if (playerIds.length < template.minPlayers || playerIds.length > template.maxPlayers) {
      throw new Error(`Invalid player count for ${templateId}. Min: ${template.minPlayers}, Max: ${template.maxPlayers}`);
    }
    
    const gameId = this.generateGameId();
    
    // Create initial game state
    const gameState = {
      maze: this.cloneMaze(template.maze),
      players: [],
      bombs: [],
      explosions: [],
      powerUps: [],
      template: template,
      timeLeft: template.duration,
      status: 'active',
      round: 1,
      maxRounds: options.maxRounds || 3
    };
    
    // Add players with starting positions
    const startPositions = this.getStartPositions(template.maze, playerIds.length);
    for (let i = 0; i < playerIds.length; i++) {
      gameState.players.push({
        id: playerIds[i],
        x: startPositions[i].x,
        y: startPositions[i].y,
        bombs: 1, // Starting bomb count
        maxBombs: 1,
        bombRange: 1,
        speed: 1,
        lives: 1,
        alive: true,
        kills: 0,
        remoteDetonator: false
      });
    }
    
    // Add random power-ups to the maze (on empty spaces)
    this.addPowerUps(gameState, template.powerUps);
    
    const game = {
      id: gameId,
      type: 'bomberman',
      gameState,
      startTime: new Date(),
      options
    };
    
    this.activeGames.set(gameId, game);
    return game;
  }

  // Get start positions for players
  getStartPositions(maze, playerCount) {
    const positions = [];
    
    switch(playerCount) {
      case 2:
        positions.push({x: 1, y: 1}, {x: maze[0].length - 2, maze.length - 2});
        break;
      case 3:
        positions.push({x: 1, y: 1}, {x: maze[0].length - 2, y: 1}, {x: 1, y: maze.length - 2});
        break;
      case 4:
        positions.push({x: 1, y: 1}, {x: maze[0].length - 2, y: 1}, 
                      {x: 1, y: maze.length - 2}, {x: maze[0].length - 2, y: maze.length - 2});
        break;
      case 6:
        positions.push({x: 1, y: 1}, {x: 3, y: 1}, {x: 5, y: 1},
                      {x: 1, y: maze.length - 2}, {x: 3, y: maze.length - 2}, {x: 5, y: maze.length - 2});
        break;
      case 8:
        positions.push({x: 1, y: 1}, {x: 3, y: 1}, {x: 5, y: 1}, {x: 7, y: 1},
                      {x: 1, y: maze.length - 2}, {x: 3, y: maze.length - 2}, 
                      {x: 5, y: maze.length - 2}, {x: 7, y: maze.length - 2});
        break;
      default:
        positions.push({x: 1, y: 1});
    }
    
    return positions;
  }

  // Add power-ups to the maze
  addPowerUps(gameState, availablePowerUps, count = 5) {
    for (let i = 0; i < count; i++) {
      // Find empty space in maze (value 0)
      let emptySpaces = [];
      for (let y = 0; y < gameState.maze.length; y++) {
        for (let x = 0; x < gameState.maze[0].length; x++) {
          if (gameState.maze[y][x] === 0) {
            // Check if no player is at this position
            const playerHere = gameState.players.some(p => p.x === x && p.y === y);
            if (!playerHere) {
              emptySpaces.push({x, y});
            }
          }
        }
      }
      
      if (emptySpaces.length > 0) {
        const randomSpace = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
        const randomPowerUp = availablePowerUps[Math.floor(Math.random() * availablePowerUps.length)];
        
        gameState.powerUps.push({
          x: randomSpace.x,
          y: randomSpace.y,
          type: randomPowerUp,
          id: `pu_${Date.now()}_${i}`
        });
      }
    }
  }

  // Handle player movement
  movePlayer(gameId, playerId, direction) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    const player = game.gameState.players.find(p => p.id === playerId);
    if (!player || !player.alive) return { success: false, error: 'Player not found or dead' };
    
    let newX = player.x;
    let newY = player.y;
    
    switch(direction) {
      case 'up': newY = Math.max(0, player.y - player.speed); break;
      case 'down': newY = Math.min(game.gameState.maze.length - 1, player.y + player.speed); break;
      case 'left': newX = Math.max(0, player.x - player.speed); break;
      case 'right': newX = Math.min(game.gameState.maze[0].length - 1, player.x + player.speed); break;
      default: return { success: false, error: 'Invalid direction' };
    }
    
    // Check if movement is possible (not a wall)
    if (game.gameState.maze[newY][newX] === 1) { // Wall
      return { success: false, error: 'Cannot move through wall' };
    }
    
    // Check for explosion at destination
    const explosionAtDest = game.gameState.explosions.some(exp => exp.x === newX && exp.y === newY);
    if (explosionAtDest) {
      this.killPlayer(game, player);
      return { success: false, error: 'Player killed by explosion' };
    }
    
    // Update player position
    player.x = newX;
    player.y = newY;
    
    // Check for power-up collection
    this.checkPowerUpCollection(game, player);
    
    return { success: true, position: { x: newX, y: newY } };
  }

  // Player places a bomb
  placeBomb(gameId, playerId) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    const player = game.gameState.players.find(p => p.id === playerId);
    if (!player || !player.alive) return { success: false, error: 'Player not found or dead' };
    
    // Check if player can place more bombs
    const playerBombs = game.gameState.bombs.filter(bomb => bomb.playerId === playerId);
    if (playerBombs.length >= player.maxBombs) {
      return { success: false, error: 'Max bombs reached' };
    }
    
    // Check if player is standing on a bomb
    const bombAtPosition = game.gameState.bombs.some(bomb => bomb.x === player.x && bomb.y === player.y);
    if (bombAtPosition) {
      return { success: false, error: 'Cannot place bomb on existing bomb' };
    }
    
    // Create bomb
    const bomb = {
      id: `bomb_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      x: player.x,
      y: player.y,
      playerId: playerId,
      timer: 3, // 3 seconds before explosion
      range: player.bombRange
    };
    
    game.gameState.bombs.push(bomb);
    
    return { success: true, bombId: bomb.id };
  }

  // Check for power-up collection
  checkPowerUpCollection(game, player) {
    const powerUpIndex = game.gameState.powerUps.findIndex(
      pu => pu.x === player.x && pu.y === player.y
    );
    
    if (powerUpIndex !== -1) {
      const powerUp = game.gameState.powerUps[powerUpIndex];
      
      // Apply power-up effect
      switch(powerUp.type) {
        case 'bomb_up':
          player.maxBombs += 1;
          break;
        case 'fire_up':
          player.bombRange += 1;
          break;
        case 'speed_up':
          player.speed = Math.min(3, player.speed + 0.5); // Max speed of 3
          break;
        case 'remote_detonator':
          player.remoteDetonator = true;
          break;
        case 'skull':
          // Negative effect - reduce max bombs
          player.maxBombs = Math.max(1, player.maxBombs - 1);
          break;
      }
      
      // Remove collected power-up
      game.gameState.powerUps.splice(powerUpIndex, 1);
    }
  }

  // Update game state (this would be called periodically during the game)
  updateGameState(gameId) {
    const game = this.activeGames.get(gameId);
    if (!game || game.gameState.status !== 'active') return;
    
    // Update bombs
    this.updateBombs(game);
    
    // Check for game end conditions
    if (this.checkGameOver(game)) {
      this.endGame(gameId);
    }
  }

  // Update bombs (decrease timer, explode when timer reaches 0)
  updateBombs(game) {
    const bombsToRemove = [];
    
    for (const bomb of game.gameState.bombs) {
      bomb.timer -= 1; // Assuming this runs every second
      
      if (bomb.timer <= 0) {
        // Create explosion
        this.explodeBomb(game, bomb);
        bombsToRemove.push(bomb.id);
      }
    }
    
    // Remove exploded bombs
    game.gameState.bombs = game.gameState.bombs.filter(bomb => !bombsToRemove.includes(bomb.id));
    
    // Update explosions
    this.updateExplosions(game);
  }

  // Explode a bomb and create explosion pattern
  explodeBomb(game, bomb) {
    // Add center explosion
    game.gameState.explosions.push({
      x: bomb.x,
      y: bomb.y,
      duration: 1 // 1 second explosion
    });
    
    // Add explosions in 4 directions based on range
    const directions = [
      { dx: 0, dy: -1 }, // Up
      { dx: 0, dy: 1 },  // Down
      { dx: -1, dy: 0 }, // Left
      { dx: 1, dy: 0 }   // Right
    ];
    
    for (const dir of directions) {
      for (let i = 1; i <= bomb.range; i++) {
        const x = bomb.x + dir.dx * i;
        const y = bomb.y + dir.dy * i;
        
        // Stop if we hit a wall
        if (x < 0 || x >= game.gameState.maze[0].length || 
            y < 0 || y >= game.gameState.maze.length || 
            game.gameState.maze[y][x] === 1) {
          break;
        }
        
        // Add explosion
        game.gameState.explosions.push({
          x: x,
          y: y,
          duration: 1
        });
        
        // Destroy destructible blocks (2)
        if (game.gameState.maze[y][x] === 2) {
          game.gameState.maze[y][x] = 0;
          
          // Maybe spawn a power-up
          if (Math.random() < 0.3) { // 30% chance
            const availablePowerUps = game.gameState.template.powerUps;
            if (availablePowerUps.length > 0) {
              const randomPowerUp = availablePowerUps[Math.floor(Math.random() * availablePowerUps.length)];
              game.gameState.powerUps.push({
                x: x,
                y: y,
                type: randomPowerUp,
                id: `pu_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
              });
            }
          }
          
          break; // Explosion stops at destructible block
        }
      }
    }
    
    // Check for players hit by explosions
    this.checkExplosionDamage(game, bomb);
  }

  // Check if explosions damage players
  checkExplosionDamage(game, bomb) {
    const explosionPositions = this.getExplosionPositions(bomb, game);
    
    for (const player of game.gameState.players) {
      if (player.alive) {
        const inExplosion = explosionPositions.some(exp => exp.x === player.x && exp.y === player.y);
        if (inExplosion) {
          this.killPlayer(game, player);
        }
      }
    }
  }

  // Get all positions affected by a bomb explosion
  getExplosionPositions(bomb, game) {
    const positions = [{ x: bomb.x, y: bomb.y }];
    
    const directions = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 }
    ];
    
    for (const dir of directions) {
      for (let i = 1; i <= bomb.range; i++) {
        const x = bomb.x + dir.dx * i;
        const y = bomb.y + dir.dy * i;
        
        if (x < 0 || x >= game.gameState.maze[0].length || 
            y < 0 || y >= game.gameState.maze.length || 
            game.gameState.maze[y][x] === 1) {
          break;
        }
        
        positions.push({ x, y });
        
        if (game.gameState.maze[y][x] === 2) break; // Explosion stops at destructible block
      }
    }
    
    return positions;
  }

  // Update explosions (decrease duration, remove when 0)
  updateExplosions(game) {
    for (const explosion of game.gameState.explosions) {
      explosion.duration -= 1;
    }
    
    // Remove expired explosions
    game.gameState.explosions = game.gameState.explosions.filter(explosion => explosion.duration > 0);
  }

  // Kill a player
  killPlayer(game, player) {
    player.alive = false;
    player.lives -= 1;
    
    // Find the player who placed the bomb that killed this player
    // This is a simplified version - in a real game, we'd track which bomb caused the death
    if (player.lives <= 0) {
      const killer = game.gameState.players.find(p => p.id !== player.id && p.alive);
      if (killer) {
        killer.kills += 1;
      }
    }
  }

  // Check if game is over
  checkGameOver(game) {
    const alivePlayers = game.gameState.players.filter(p => p.alive && p.lives > 0);
    
    // Game ends when only one player remains alive or time runs out
    return alivePlayers.length <= 1 || game.gameState.timeLeft <= 0;
  }

  // End the game and return winner
  endGame(gameId) {
    const game = this.activeGames.get(gameId);
    if (!game) return null;
    
    game.gameState.status = 'completed';
    game.endTime = new Date();
    
    // Determine winner
    const alivePlayers = game.gameState.players.filter(p => p.alive && p.lives > 0);
    if (alivePlayers.length === 1) {
      game.winner = alivePlayers[0].id;
    } else {
      // Most kills wins if time ran out
      game.winner = game.gameState.players
        .sort((a, b) => b.kills - a.kills)[0]?.id || null;
    }
    
    this.activeGames.set(gameId, game);
    return game;
  }

  // Get active game
  getGame(gameId) {
    return this.activeGames.get(gameId);
  }

  // Execute bot actions in Bomberman game
  async executeBotActions(gameId, botId, botActions) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    // Execute each action in the bot's command queue
    const results = [];
    
    for (const action of botActions) {
      let result;
      
      switch(action.type) {
        case 'move':
          result = this.movePlayer(gameId, botId, action.direction);
          break;
          
        case 'place_bomb':
          result = this.placeBomb(gameId, botId);
          break;
          
        case 'wait':
          result = { success: true, type: 'wait' };
          break;
          
        default:
          result = { success: false, error: `Unknown action: ${action.type}` };
      }
      
      results.push(result);
    }
    
    return { success: true, results };
  }

  // Clone a maze to avoid reference issues
  cloneMaze(maze) {
    return maze.map(row => [...row]);
  }

  // Generate a unique game ID
  generateGameId() {
    return `bomberman_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = new BombermanGameService();