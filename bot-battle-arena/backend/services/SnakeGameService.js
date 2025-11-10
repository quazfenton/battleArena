// backend/services/SnakeGameService.js
const BotExecutionService = require('./BotExecutionService');

class SnakeGameService {
  constructor() {
    this.activeGames = new Map(); // Track active Snake games
    this.gameTemplates = new Map(); // Store game templates
    
    this.initGameTemplates();
  }

  // Initialize default Snake game templates
  initGameTemplates() {
    // Default templates for Snake
    this.gameTemplates.set('classic', {
      id: 'classic',
      name: 'Classic Snake',
      width: 20,
      height: 20,
      description: 'Standard Snake gameplay',
      initialSpeed: 150, // ms between moves
      speedIncrease: 2, // speed increase per food
      startingLength: 3
    });
    
    this.gameTemplates.set('fast', {
      id: 'fast',
      name: 'Fast Snake',
      width: 15,
      height: 15,
      description: 'Faster-paced Snake game',
      initialSpeed: 100, // ms between moves
      speedIncrease: 3, // speed increase per food
      startingLength: 2
    });
    
    this.gameTemplates.set('maze', {
      id: 'maze',
      name: 'Maze Snake',
      width: 25,
      height: 25,
      description: 'Snake with obstacles',
      initialSpeed: 180, // ms between moves
      speedIncrease: 2, // speed increase per food
      startingLength: 3,
      obstacles: true
    });
  }

  // Create a new Snake game session
  createGame(playerId, options = {}) {
    const templateId = options.templateId || 'classic';
    const template = this.gameTemplates.get(templateId);
    
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }
    
    const gameId = this.generateGameId();
    
    // Create initial snake in the center of the board
    const startX = Math.floor(template.width / 2);
    const startY = Math.floor(template.height / 2);
    
    // Create snake body (horizontal)
    const snake = [];
    for (let i = 0; i < template.startingLength; i++) {
      snake.push({
        x: startX - i,
        y: startY
      });
    }
    
    // Create initial game state
    const gameState = {
      width: template.width,
      height: template.height,
      snake,
      direction: 'right',
      nextDirection: 'right',
      food: this.generateFoodPosition(template.width, template.height, snake),
      score: 0,
      level: 1,
      speed: template.initialSpeed,
      gameSpeed: template.initialSpeed,
      lastMoveTime: Date.now(),
      status: 'active',
      obstacles: template.obstacles ? this.generateObstacles(template.width, template.height) : [],
      template: template
    };
    
    const game = {
      id: gameId,
      type: 'snake',
      gameState,
      playerId,
      startTime: new Date(),
      options
    };
    
    this.activeGames.set(gameId, game);
    return game;
  }

  // Generate a random food position not on the snake
  generateFoodPosition(width, height, snake) {
    let food;
    let validPosition = false;
    
    while (!validPosition) {
      food = {
        x: Math.floor(Math.random() * width),
        y: Math.floor(Math.random() * height)
      };
      
      // Check if food position is not on snake
      validPosition = !snake.some(segment => segment.x === food.x && segment.y === food.y);
    }
    
    return food;
  }

  // Generate obstacles for maze mode
  generateObstacles(width, height) {
    const obstacles = [];
    
    // Add random obstacles (about 5% of the board)
    const obstacleCount = Math.floor((width * height) * 0.05);
    
    for (let i = 0; i < obstacleCount; i++) {
      const obstacle = {
        x: Math.floor(Math.random() * width),
        y: Math.floor(Math.random() * height)
      };
      
      // Make sure the obstacle is not in the center area where snake starts
      if (!(Math.abs(obstacle.x - width/2) < 4 && Math.abs(obstacle.y - height/2) < 4)) {
        obstacles.push(obstacle);
      }
    }
    
    return obstacles;
  }

  // Change snake direction
  changeDirection(gameId, direction) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    if (game.gameState.status !== 'active') {
      return { success: false, error: 'Game is not active' };
    }
    
    // Prevent 180-degree turns
    const currentDir = game.gameState.direction;
    if (
      (currentDir === 'up' && direction === 'down') ||
      (currentDir === 'down' && direction === 'up') ||
      (currentDir === 'left' && direction === 'right') ||
      (currentDir === 'right' && direction === 'left')
    ) {
      return { success: false, error: 'Cannot reverse direction' };
    }
    
    game.gameState.nextDirection = direction;
    return { success: true, direction };
  }

  // Move snake
  moveSnake(gameId) {
    const game = this.activeGames.get(gameId);
    if (!game || game.gameState.status !== 'active') return;
    
    // Update direction
    game.gameState.direction = game.gameState.nextDirection;
    
    // Get current head
    const head = { ...game.gameState.snake[0] };
    
    // Calculate new head position based on direction
    switch (game.gameState.direction) {
      case 'up':
        head.y--;
        break;
      case 'down':
        head.y++;
        break;
      case 'left':
        head.x--;
        break;
      case 'right':
        head.x++;
        break;
    }
    
    // Check for collisions with walls
    if (head.x < 0 || head.x >= game.gameState.width || 
        head.y < 0 || head.y >= game.gameState.height) {
      game.gameState.status = 'game_over';
      return { success: false, reason: 'wall_collision' };
    }
    
    // Check for collisions with obstacles (in maze mode)
    if (game.gameState.template.obstacles) {
      const obstacleHit = game.gameState.obstacles.some(
        obs => obs.x === head.x && obs.y === head.y
      );
      if (obstacleHit) {
        game.gameState.status = 'game_over';
        return { success: false, reason: 'obstacle_collision' };
      }
    }
    
    // Check for collisions with self
    if (game.gameState.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      game.gameState.status = 'game_over';
      return { success: false, reason: 'self_collision' };
    }
    
    // Add new head
    game.gameState.snake.unshift(head);
    
    // Check if food is eaten
    const food = game.gameState.food;
    if (head.x === food.x && head.y === food.y) {
      // Increase score
      game.gameState.score += 10 * game.gameState.level;
      
      // Generate new food
      game.gameState.food = this.generateFoodPosition(
        game.gameState.width, 
        game.gameState.height, 
        game.gameState.snake
      );
      
      // Increase speed slightly
      game.gameState.gameSpeed = Math.max(50, game.gameState.gameSpeed - game.gameState.template.speedIncrease);
    } else {
      // Remove tail if no food was eaten
      game.gameState.snake.pop();
    }
    
    // Check for level up (every 5 foods)
    if (game.gameState.score > 0 && game.gameState.score % 50 === 0) {
      game.gameState.level++;
    }
    
    return { success: true, position: head };
  }

  // Update game state (automatic movement)
  updateGameState(gameId) {
    const game = this.activeGames.get(gameId);
    if (!game || game.gameState.status !== 'active') return;
    
    const now = Date.now();
    if (now - game.gameState.lastMoveTime > game.gameState.gameSpeed) {
      this.moveSnake(gameId);
      game.gameState.lastMoveTime = now;
    }
  }

  // Execute bot actions for Snake game
  executeBotActions(gameId, actions) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    const results = [];
    
    for (const action of actions) {
      let result;
      
      if (action.type === 'change_direction') {
        result = this.changeDirection(gameId, action.direction);
      } else {
        result = { success: false, error: `Unknown action: ${action.type}` };
      }
      
      results.push(result);
    }
    
    return { success: true, results };
  }

  // Get active game
  getGame(gameId) {
    return this.activeGames.get(gameId);
  }

  // Get game templates
  getGameTemplates() {
    return Array.from(this.gameTemplates.values());
  }

  // Generate a unique game ID
  generateGameId() {
    return `snake_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = new SnakeGameService();