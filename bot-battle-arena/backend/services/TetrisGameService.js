// backend/services/TetrisGameService.js
const BotExecutionService = require('./BotExecutionService');

class TetrisGameService {
  constructor() {
    this.activeGames = new Map(); // Track active Tetris games
    this.gameTemplates = new Map(); // Store game templates
    
    this.initGameTemplates();
  }

  // Initialize default Tetris game templates
  initGameTemplates() {
    // Define Tetris piece shapes (tetrominoes)
    const tetrominoes = {
      I: { shape: [[1, 1, 1, 1]], color: '#00FFFF' }, // Cyan
      O: { shape: [[1, 1], [1, 1]], color: '#FFFF00' }, // Yellow
      T: { shape: [[0, 1, 0], [1, 1, 1]], color: '#800080' }, // Purple
      S: { shape: [[0, 1, 1], [1, 1, 0]], color: '#00FF00' }, // Green
      Z: { shape: [[1, 1, 0], [0, 1, 1]], color: '#FF0000' }, // Red
      J: { shape: [[1, 0, 0], [1, 1, 1]], color: '#0000FF' }, // Blue
      L: { shape: [[0, 0, 1], [1, 1, 1]], color: '#FF7F00' }  // Orange
    };
    
    this.gameTemplates.set('default', {
      id: 'default',
      name: 'Standard Tetris',
      width: 10,
      height: 20,
      tetrominoes,
      description: 'Classic Tetris gameplay',
      level: 1,
      linesToLevel: 10,
      startingSpeed: 1000 // ms per drop
    });
    
    this.gameTemplates.set('sprint', {
      id: 'sprint',
      name: 'Sprint Tetris',
      width: 10,
      height: 20,
      tetrominoes,
      description: 'Fast-paced Tetris with increasing difficulty',
      level: 1,
      linesToLevel: 5,
      startingSpeed: 500 // Faster drop
    });
  }

  // Create a new Tetris game session
  createGame(playerId, options = {}) {
    const templateId = options.templateId || 'default';
    const template = this.gameTemplates.get(templateId);
    
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }
    
    const gameId = this.generateGameId();
    
    // Create empty game board
    const board = Array(template.height).fill().map(() => Array(template.width).fill(0));
    
    // Create initial game state
    const gameState = {
      board,
      currentPiece: this.getRandomPiece(template.tetrominoes),
      nextPiece: this.getRandomPiece(template.tetrominoes),
      width: template.width,
      height: template.height,
      score: 0,
      level: template.level,
      lines: 0,
      dropInterval: template.startingSpeed,
      lastDropTime: Date.now(),
      status: 'active',
      template: template,
      gameSpeed: template.startingSpeed
    };
    
    const game = {
      id: gameId,
      type: 'tetris',
      gameState,
      playerId,
      startTime: new Date(),
      options
    };
    
    this.activeGames.set(gameId, game);
    return game;
  }

  // Get a random tetromino piece
  getRandomPiece(tetrominoes) {
    const pieces = Object.keys(tetrominoes);
    const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
    const pieceData = tetrominoes[randomPiece];
    
    return {
      type: randomPiece,
      shape: pieceData.shape,
      color: pieceData.color,
      x: Math.floor(this.gameTemplates.get('default').width / 2) - Math.floor(pieceData.shape[0].length / 2),
      y: 0
    };
  }

  // Move current piece left/right
  movePiece(gameId, direction) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    if (game.gameState.status !== 'active') {
      return { success: false, error: 'Game is not active' };
    }
    
    const newPiece = { ...game.gameState.currentPiece };
    
    if (direction === 'left') {
      newPiece.x--;
    } else if (direction === 'right') {
      newPiece.x++;
    } else if (direction === 'down') {
      newPiece.y++;
    }
    
    // Check if move is valid
    if (this.isValidMove(game.gameState.board, newPiece)) {
      game.gameState.currentPiece = newPiece;
      return { success: true, position: { x: newPiece.x, y: newPiece.y } };
    } else {
      // If moving down and invalid, place the piece
      if (direction === 'down') {
        this.placePiece(game);
        this.clearLines(game);
        
        // Check game over
        if (game.gameState.status === 'active') {
          this.spawnNewPiece(game);
        }
      }
      
      return { success: false, blocked: true };
    }
  }

  // Rotate current piece
  rotatePiece(gameId) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    if (game.gameState.status !== 'active') {
      return { success: false, error: 'Game is not active' };
    }
    
    const rotatedPiece = { ...game.gameState.currentPiece };
    rotatedPiece.shape = this.rotateMatrix(rotatedPiece.shape);
    
    // Check if rotation is valid
    if (this.isValidMove(game.gameState.board, rotatedPiece)) {
      game.gameState.currentPiece = rotatedPiece;
      return { success: true, rotated: true };
    }
    
    return { success: false, blocked: true };
  }

  // Hard drop (instantly drop piece to bottom)
  hardDrop(gameId) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    if (game.gameState.status !== 'active') {
      return { success: false, error: 'Game is not active' };
    }
    
    // Move piece down until it can't move further
    let newPiece = { ...game.gameState.currentPiece };
    while (this.isValidMove(game.gameState.board, { ...newPiece, y: newPiece.y + 1 })) {
      newPiece.y++;
    }
    
    game.gameState.currentPiece = newPiece;
    this.placePiece(game);
    this.clearLines(game);
    
    // Check game over
    if (game.gameState.status === 'active') {
      this.spawnNewPiece(game);
    }
    
    return { success: true, dropped: true };
  }

  // Rotate a matrix (for piece rotation)
  rotateMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const result = Array(cols).fill().map(() => Array(rows).fill(0));
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        result[x][rows - 1 - y] = matrix[y][x];
      }
    }
    
    return result;
  }

  // Check if a piece move is valid
  isValidMove(board, piece) {
    const shape = piece.shape;
    
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        // If the cell is not empty in the piece's shape
        if (shape[y][x]) {
          const boardX = piece.x + x;
          const boardY = piece.y + y;
          
          // Check if position is within board boundaries
          if (boardX < 0 || boardX >= board[0].length || boardY >= board.length) {
            return false;
          }
          
          // Check if position is not colliding with placed pieces
          if (boardY >= 0 && board[boardY][boardX]) {
            return false;
          }
        }
      }
    }
    
    return true;
  }

  // Place the current piece on the board
  placePiece(game) {
    const piece = game.gameState.currentPiece;
    const shape = piece.shape;
    
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x]) {
          const boardX = piece.x + x;
          const boardY = piece.y + y;
          
          if (boardY >= 0) { // Only place if on the board
            // Store piece type as positive number
            game.gameState.board[boardY][boardX] = piece.type.charCodeAt(0) - 64; // Convert to number
          }
        }
      }
    }
  }

  // Clear completed lines
  clearLines(game) {
    const board = game.gameState.board;
    const newBoard = [];
    let linesCleared = 0;
    
    // Count and remove completed lines
    for (let y = 0; y < board.length; y++) {
      if (board[y].every(cell => cell !== 0)) {
        // Line is complete, don't add it to new board
        linesCleared++;
      } else {
        // Line is not complete, add it to new board
        newBoard.unshift([...board[y]]);
      }
    }
    
    // Fill the top with empty lines
    while (newBoard.length < game.gameState.height) {
      newBoard.push(Array(game.gameState.width).fill(0));
    }
    
    // Update board
    game.gameState.board = newBoard;
    
    // Update score and lines
    if (linesCleared > 0) {
      game.gameState.lines += linesCleared;
      
      // Score based on number of lines cleared (standard Tetris scoring)
      const linePoints = [0, 40, 100, 300, 1200];
      game.gameState.score += linePoints[linesCleared] * game.gameState.level;
      
      // Level up based on lines cleared
      const newLevel = Math.floor(game.gameState.lines / 10) + 1;
      if (newLevel > game.gameState.level) {
        game.gameState.level = newLevel;
        // Increase speed as level increases
        game.gameState.gameSpeed = Math.max(50, 1000 - (game.gameState.level - 1) * 50);
      }
    }
  }

  // Spawn a new piece
  spawnNewPiece(game) {
    game.gameState.currentPiece = game.gameState.nextPiece;
    game.gameState.nextPiece = this.getRandomPiece(game.gameState.template.tetrominoes);
    
    // Check if new piece can be placed (game over condition)
    if (!this.isValidMove(game.gameState.board, game.gameState.currentPiece)) {
      game.gameState.status = 'game_over';
    }
  }

  // Update game state (automatic drop)
  updateGameState(gameId) {
    const game = this.activeGames.get(gameId);
    if (!game || game.gameState.status !== 'active') return;
    
    const now = Date.now();
    if (now - game.gameState.lastDropTime > game.gameState.gameSpeed) {
      this.movePiece(gameId, 'down');
      game.gameState.lastDropTime = now;
    }
  }

  // Execute bot actions for Tetris game
  executeBotActions(gameId, actions) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    const results = [];
    
    for (const action of actions) {
      let result;
      
      switch(action.type) {
        case 'move':
          result = this.movePiece(gameId, action.direction);
          break;
          
        case 'rotate':
          result = this.rotatePiece(gameId);
          break;
          
        case 'hard_drop':
          result = this.hardDrop(gameId);
          break;
          
        default:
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
    return `tetris_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = new TetrisGameService();