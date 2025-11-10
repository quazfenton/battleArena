// backend/services/ChessGameService.js
const BotExecutionService = require('./BotExecutionService');

class ChessGameService {
  constructor() {
    this.activeGames = new Map(); // Track active chess games
    this.gameTemplates = new Map(); // Store game templates
    
    this.initGameTemplates();
  }

  // Initialize default chess game templates
  initGameTemplates() {
    // Standard chess starting position
    const standardBoard = [
      ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
      ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
    ];
    
    this.gameTemplates.set('standard', {
      id: 'standard',
      name: 'Standard Chess',
      board: standardBoard,
      description: 'Classical chess with standard rules',
      timeControl: '10+0', // 10 minutes per player, 0 increment
      variants: ['standard', 'blitz', 'rapid']
    });
    
    // Chess960 starting position (one example)
    const chess960Board = [
      ['b', 'n', 'r', 'k', 'q', 'b', 'n', 'r'],
      ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      ['B', 'N', 'R', 'K', 'Q', 'B', 'N', 'R']
    ];
    
    this.gameTemplates.set('chess960', {
      id: 'chess960',
      name: 'Chess960 (Fischer Random)',
      board: chess960Board,
      description: 'Randomized back-rank starting position',
      timeControl: '10+0',
      variants: ['chess960']
    });
    
    // Blitz chess template
    const blitzBoard = [
      ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
      ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
    ];
    
    this.gameTemplates.set('blitz', {
      id: 'blitz',
      name: 'Blitz Chess',
      board: blitzBoard,
      description: 'Fast-paced chess with short time controls',
      timeControl: '5+3', // 5 minutes + 3 second increment
      variants: ['blitz', 'bullet']
    });
  }

  // Create a new chess game
  createGame(player1Id, player2Id, options = {}) {
    const templateId = options.templateId || 'standard';
    const template = this.gameTemplates.get(templateId);
    
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }
    
    const gameId = this.generateGameId();
    
    // Parse time control
    const [baseTime, increment] = template.timeControl.split('+').map(Number);
    
    // Create initial game state
    const gameState = {
      board: this.cloneBoard(template.board),
      currentPlayer: 'white', // White always starts
      moveHistory: [],
      capturedPieces: { white: [], black: [] },
      gameStatus: 'active', // active, check, checkmate, stalemate, draw
      winner: null,
      turn: 1,
      clock: {
        white: baseTime * 60, // Convert to seconds
        black: baseTime * 60,
        increment: increment,
        lastMoveTime: Date.now()
      },
      castlingRights: {
        white: { kingSide: true, queenSide: true },
        black: { kingSide: true, queenSide: true }
      },
      enPassantTarget: null,
      halfMoveClock: 0, // For 50-move rule
      fullMoveNumber: 1,
      template: template,
      options: options,
      players: {
        white: player1Id,
        black: player2Id
      }
    };
    
    const game = {
      id: gameId,
      type: 'chess',
      gameState,
      createdAt: new Date(),
      lastActivity: new Date()
    };
    
    this.activeGames.set(gameId, game);
    
    return game;
  }

  // Make a move
  makeMove(gameId, playerId, from, to) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    if (game.gameState.gameStatus !== 'active') {
      return { success: false, error: 'Game is not active' };
    }
    
    // Check if it's the right player's turn
    const playerColor = this.getPlayerColor(game, playerId);
    if (playerColor !== game.gameState.currentPlayer) {
      return { success: false, error: 'Not your turn' };
    }
    
    // Validate and execute move
    const moveResult = this.validateAndExecuteMove(game, from, to, playerColor);
    
    if (moveResult.success) {
      // Update game state
      game.gameState.currentPlayer = playerColor === 'white' ? 'black' : 'white';
      game.gameState.turn++;
      game.gameState.fullMoveNumber = Math.ceil(game.gameState.turn / 2);
      
      // Update clock (simplified for now)
      game.gameState.clock.lastMoveTime = Date.now();
      
      // Check for game end conditions
      const gameEnd = this.checkGameEnd(game);
      if (gameEnd.ended) {
        game.gameState.gameStatus = gameEnd.status;
        game.gameState.winner = gameEnd.winner;
      }
      
      return { 
        success: true, 
        move: moveResult.move,
        gameState: this.getPublicGameState(game.gameState)
      };
    } else {
      return moveResult;
    }
  }

  // Validate and execute a move
  validateAndExecuteMove(game, from, to, playerColor) {
    const { board } = game.gameState;
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    
    // Check if from position has a piece of correct color
    const piece = board[fromRow][fromCol];
    if (!piece) {
      return { success: false, error: 'No piece at starting position' };
    }
    
    const pieceColor = this.getPieceColor(piece);
    if (pieceColor !== playerColor) {
      return { success: false, error: 'Not your piece' };
    }
    
    // Check if move is valid according to chess rules
    if (!this.isValidMove(game, from, to, piece)) {
      return { success: false, error: 'Invalid move' };
    }
    
    // Create a temporary board to check for check
    const tempBoard = this.cloneBoard(board);
    tempBoard[toRow][toCol] = tempBoard[fromRow][fromCol];
    tempBoard[fromRow][fromCol] = null;
    
    // Check if this move puts own king in check
    if (this.isKingInCheck(tempBoard, playerColor)) {
      return { success: false, error: 'Move would put your own king in check' };
    }
    
    // Execute the move
    const capturedPiece = board[toRow][toCol];
    const movedPiece = board[fromRow][fromCol];
    
    // Update captured pieces
    if (capturedPiece) {
      const capturedColor = this.getPieceColor(capturedPiece);
      game.gameState.capturedPieces[capturedColor].push(capturedPiece);
    }
    
    // Move the piece
    board[toRow][toCol] = movedPiece;
    board[fromRow][fromCol] = null;
    
    // Handle special moves
    this.handleSpecialMoves(game, from, to, movedPiece);
    
    // Update move counters
    if (capturedPiece || movedPiece.toLowerCase() === 'p') {
      game.gameState.halfMoveClock = 0; // Reset half-move clock on capture or pawn move
    } else {
      game.gameState.halfMoveClock++; // Increment for non-captures and non-pawn moves
    }
    
    // Record the move
    const move = {
      from: [fromRow, fromCol],
      to: [toRow, toCol],
      piece: movedPiece,
      captured: capturedPiece || null,
      player: playerColor,
      special: this.detectSpecialMove(game, from, to, movedPiece, capturedPiece)
    };
    
    game.gameState.moveHistory.push(move);
    
    return { success: true, move };
  }
  
  // Detect special moves
  detectSpecialMove(game, from, to, piece, capturedPiece) {
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    
    // Castling detected by king moving more than one square horizontally
    if (piece.toLowerCase() === 'k' && Math.abs(fromCol - toCol) === 2) {
      return 'castling';
    }
    
    // Pawn promotion detected by reaching the opposite side
    if (piece.toLowerCase() === 'p' && (toRow === 0 || toRow === 7)) {
      return 'promotion';
    }
    
    // En passant detected by capturing where there's no piece
    if (piece.toLowerCase() === 'p' && fromCol !== toCol && !capturedPiece) {
      return 'en_passant';
    }
    
    // Capture detected if captured piece exists
    if (capturedPiece) {
      return 'capture';
    }
    
    return 'normal';
  }
  
  // Check if a king is in check on the given board
  isKingInCheck(board, color) {
    // Find the king's position
    let kingRow = -1, kingCol = -1;
    const kingPiece = color === 'white' ? 'K' : 'k';
    
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (board[row][col] === kingPiece) {
          kingRow = row;
          kingCol = col;
          break;
        }
      }
      if (kingRow !== -1) break;
    }
    
    if (kingRow === -1) return false; // King not found
    
    // Check if any opponent piece can capture the king
    const opponentColor = color === 'white' ? 'black' : 'white';
    
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && this.getPieceColor(piece) === opponentColor) {
          // Check if this opponent piece can move to the king's position
          // This is a simplified version - a full implementation would need
          // special logic for each piece type based on its attack vectors
          
          // For now, we'll use the same move validation logic
          if (this.canAttackSquare(board, row, col, kingRow, kingCol, piece)) {
            return true;
          }
        }
      }
    }
    
    return false;
  }
  
  // Check if a piece at (fromRow, fromCol) can attack square (toRow, toCol)
  canAttackSquare(board, fromRow, fromCol, toRow, toCol, piece) {
    // Temporarily move the piece to check if it can attack the square
    const tempBoard = this.cloneBoard(board);
    tempBoard[toRow][toCol] = tempBoard[fromRow][fromCol];
    tempBoard[fromRow][fromCol] = null;
    
    // Check if the move is valid for the piece type
    // This is a simplified check - in a real implementation, attack logic would differ 
    // from move logic for pawns (which capture diagonally but move differently)
    const mockGame = {
      gameState: { board: tempBoard }
    };
    
    // For now, just return true if this piece can theoretically move to this position
    // A full implementation would include detailed attack patterns for each piece type
    switch (piece.toLowerCase()) {
      case 'p': // Pawn attacks
        const direction = piece === piece.toUpperCase() ? -1 : 1;
        return (toRow === fromRow + direction && 
               Math.abs(toCol - fromCol) === 1 && 
               tempBoard[toRow][toCol]); // Must capture something
      case 'n': // Knight
        const rowDiff = Math.abs(fromRow - toRow);
        const colDiff = Math.abs(fromCol - toCol);
        return (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2);
      default:
        // For other pieces, reuse movement validation
        return this.isValidMoveBasedOnType(piece, fromRow, fromCol, toRow, toCol, board);
    }
  }
  
  // Check if a move is valid based on piece type (helper for attack checking)
  isValidMoveBasedOnType(piece, fromRow, fromCol, toRow, toCol, board) {
    const rowDiff = Math.abs(fromRow - toRow);
    const colDiff = Math.abs(fromCol - toCol);
    const rowDir = fromRow < toRow ? 1 : (fromRow > toRow ? -1 : 0);
    const colDir = fromCol < toCol ? 1 : (fromCol > toCol ? -1 : 0);
    
    switch (piece.toLowerCase()) {
      case 'r': // Rook
        if (fromRow !== toRow && fromCol !== toCol) return false;
        return this.isPathClear(board, fromRow, fromCol, toRow, toCol, rowDir, colDir);
      case 'b': // Bishop
        if (rowDiff !== colDiff) return false;
        return this.isPathClear(board, fromRow, fromCol, toRow, toCol, rowDir, colDir);
      case 'q': // Queen
        if (fromRow !== toRow && fromCol !== toCol && rowDiff !== colDiff) return false;
        return this.isPathClear(board, fromRow, fromCol, toRow, toCol, rowDir, colDir);
      case 'k': // King
        return rowDiff <= 1 && colDiff <= 1 && (rowDiff !== 0 || colDiff !== 0);
      default:
        return false;
    }
  }
  
  // Check if path between two positions is clear
  isPathClear(board, fromRow, fromCol, toRow, toCol, rowDir, colDir) {
    let row = fromRow + rowDir;
    let col = fromCol + colDir;
    
    while (row !== toRow || col !== toCol) {
      if (board[row][col] !== null) {
        return false; // Path blocked
      }
      row += rowDir;
      col += colDir;
    }
    
    return true; // Path is clear
  }

  // Check if a move is valid according to chess rules
  isValidMove(game, from, to, piece) {
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    const { board, currentPlayer } = game.gameState;
    
    // Check if destination has same color piece
    if (board[toRow][toCol]) {
      const destPieceColor = this.getPieceColor(board[toRow][toCol]);
      const pieceColor = this.getPieceColor(piece);
      if (destPieceColor === pieceColor) {
        return false; // Can't capture own piece
      }
    }
    
    // Get movement pattern based on piece type
    switch (piece.toLowerCase()) {
      case 'p': // Pawn
        return this.isValidPawnMove(game, from, to, piece);
      case 'r': // Rook
        return this.isValidRookMove(game, from, to);
      case 'n': // Knight
        return this.isValidKnightMove(from, to);
      case 'b': // Bishop
        return this.isValidBishopMove(game, from, to);
      case 'q': // Queen
        return this.isValidQueenMove(game, from, to);
      case 'k': // King
        return this.isValidKingMove(game, from, to);
      default:
        return false;
    }
  }

  // Validate pawn move
  isValidPawnMove(game, from, to, piece) {
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    const { board } = game.gameState;
    
    const direction = piece === piece.toUpperCase() ? -1 : 1; // White moves up (negative), black moves down (positive)
    const startRow = piece === piece.toUpperCase() ? 6 : 1;
    
    // Moving forward
    if (fromCol === toCol) {
      // Single move forward
      if (toRow === fromRow + direction && !board[toRow][toCol]) {
        return true;
      }
      // Double move from starting position
      if (fromRow === startRow && toRow === fromRow + 2 * direction && 
          !board[fromRow + direction][fromCol] && !board[toRow][toCol]) {
        return true;
      }
    }
    // Capturing diagonally
    else if (Math.abs(fromCol - toCol) === 1 && toRow === fromRow + direction) {
      if (board[toRow][toCol]) { // Capturing opponent's piece
        return true;
      }
      // En passant capture (not implemented here for simplicity)
    }
    
    return false;
  }

  // Validate rook move
  isValidRookMove(game, from, to) {
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    const { board } = game.gameState;
    
    // Rook moves horizontally or vertically
    if (fromRow !== toRow && fromCol !== toCol) return false;
    
    // Check path is clear
    if (fromRow === toRow) { // Horizontal move
      const start = Math.min(fromCol, toCol) + 1;
      const end = Math.max(fromCol, toCol);
      for (let col = start; col < end; col++) {
        if (board[fromRow][col] !== null) return false;
      }
    } else { // Vertical move
      const start = Math.min(fromRow, toRow) + 1;
      const end = Math.max(fromRow, toRow);
      for (let row = start; row < end; row++) {
        if (board[row][fromCol] !== null) return false;
      }
    }
    
    return true;
  }

  // Validate knight move
  isValidKnightMove(from, to) {
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    
    const rowDiff = Math.abs(fromRow - toRow);
    const colDiff = Math.abs(fromCol - toCol);
    
    // Knight moves in L-shape: 2 squares in one direction, 1 in the other
    return (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2);
  }

  // Validate bishop move
  isValidBishopMove(game, from, to) {
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    const { board } = game.gameState;
    
    // Bishop moves diagonally
    const rowDiff = Math.abs(fromRow - toRow);
    const colDiff = Math.abs(fromCol - toCol);
    if (rowDiff !== colDiff) return false;
    
    // Check path is clear
    const rowDir = fromRow < toRow ? 1 : -1;
    const colDir = fromCol < toCol ? 1 : -1;
    
    let row = fromRow + rowDir;
    let col = fromCol + colDir;
    
    while (row !== toRow && col !== toCol) {
      if (board[row][col] !== null) return false;
      row += rowDir;
      col += colDir;
    }
    
    return true;
  }

  // Validate queen move (combination of rook and bishop)
  isValidQueenMove(game, from, to) {
    return this.isValidRookMove(game, from, to) || this.isValidBishopMove(game, from, to);
  }

  // Validate king move
  isValidKingMove(game, from, to) {
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    
    const rowDiff = Math.abs(fromRow - toRow);
    const colDiff = Math.abs(fromCol - toCol);
    
    // King moves one square in any direction
    return rowDiff <= 1 && colDiff <= 1 && (rowDiff !== 0 || colDiff !== 0);
  }

  // Handle special moves (castling, en passant, promotion)
  handleSpecialMoves(game, from, to, piece) {
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    
    // Handle castling
    if (piece.toLowerCase() === 'k' && Math.abs(fromCol - toCol) === 2) {
      this.handleCastling(game, from, to);
    }
    
    // Handle pawn promotion
    if (piece.toLowerCase() === 'p' && (toRow === 0 || toRow === 7)) {
      // Promotes to queen by default (simplified)
      game.gameState.board[toRow][toCol] = piece === piece.toUpperCase() ? 'Q' : 'q';
    }
    
    // Handle en passant (not implemented for this version)
    
    // Update castling rights if king or rook moves
    if (piece.toLowerCase() === 'k') {
      const color = this.getPieceColor(piece);
      game.gameState.castlingRights[color] = { kingSide: false, queenSide: false };
    } else if (piece.toLowerCase() === 'r') {
      // If rook moves, remove castling rights for that side
      const color = this.getPieceColor(piece);
      if (fromRow === (color === 'white' ? 7 : 0)) {
        if (fromCol === 0) {
          game.gameState.castlingRights[color].queenSide = false;
        } else if (fromCol === 7) {
          game.gameState.castlingRights[color].kingSide = false;
        }
      }
    }
  }

  // Handle castling
  handleCastling(game, from, to) {
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    
    // Move the rook as well
    if (toCol > fromCol) { // Kingside castling
      // Move rook from h-file to f-file
      const rookCol = 7;
      const newRookCol = 5;
      game.gameState.board[toRow][newRookCol] = game.gameState.board[toRow][rookCol];
      game.gameState.board[toRow][rookCol] = null;
    } else { // Queenside castling
      // Move rook from a-file to d-file
      const rookCol = 0;
      const newRookCol = 3;
      game.gameState.board[toRow][newRookCol] = game.gameState.board[toRow][rookCol];
      game.gameState.board[toRow][rookCol] = null;
    }
  }

  // Check for game end conditions
  checkGameEnd(game) {
    // Simplified: check if king is captured (in a real implementation, 
    // we'd check for checkmate/stalemate)
    let whiteKing = false;
    let blackKing = false;
    
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = game.gameState.board[row][col];
        if (piece === 'K') whiteKing = true;
        if (piece === 'k') blackKing = true;
      }
    }
    
    if (!whiteKing) return { ended: true, status: 'checkmate', winner: 'black' };
    if (!blackKing) return { ended: true, status: 'checkmate', winner: 'white' };
    
    // Check for draw conditions (simplified)
    if (game.gameState.halfMoveClock >= 100) { // 50-move rule (actually 50 moves = 100 half-moves)
      return { ended: true, status: 'draw', winner: null };
    }
    
    return { ended: false, status: 'active', winner: null };
  }

  // Get player's color in the game
  getPlayerColor(game, playerId) {
    if (game.gameState.players.white === playerId) return 'white';
    if (game.gameState.players.black === playerId) return 'black';
    return null;
  }

  // Get piece color
  getPieceColor(piece) {
    return piece === piece.toUpperCase() ? 'white' : 'black';
  }

  // Get public game state (without sensitive information)
  getPublicGameState(gameState) {
    // Return a simplified version of the game state for public viewing
    return {
      board: gameState.board,
      currentPlayer: gameState.currentPlayer,
      gameStatus: gameState.gameStatus,
      winner: gameState.winner,
      turn: gameState.turn,
      moveHistory: gameState.moveHistory.slice(-10), // Last 10 moves
      capturedPieces: gameState.capturedPieces,
      fullMoveNumber: gameState.fullMoveNumber
    };
  }

  // Get private game state for players
  getPrivateGameState(gameId, playerId) {
    const game = this.activeGames.get(gameId);
    if (!game) return null;
    
    const playerColor = this.getPlayerColor(game, playerId);
    if (!playerColor) return null;
    
    return {
      ...this.getPublicGameState(game.gameState),
      clock: game.gameState.clock,
      playerColor,
      players: game.gameState.players
    };
  }

  // Create an AI game (human vs AI)
  createAIGame(humanPlayerId, difficulty = 'medium', options = {}) {
    const aiPlayerId = `ai_${difficulty}_${Date.now()}`;
    
    // Create a standard game with human as white and AI as black
    return this.createGame(humanPlayerId, aiPlayerId, options);
  }

  // AI makes a move (simplified AI for demonstration)
  makeAIMove(gameId) {
    const game = this.activeGames.get(gameId);
    if (!game || game.gameState.gameStatus !== 'active') return null;
    
    const aiColor = game.gameState.currentPlayer;
    const possibleMoves = this.getAllValidMoves(game, aiColor);
    
    if (possibleMoves.length === 0) {
      return null; // No moves available
    }
    
    // This is a more sophisticated AI that evaluates moves based on piece values
    let bestMove = possibleMoves[0];
    let bestScore = -Infinity;
    
    for (const move of possibleMoves) {
      const score = this.evaluateMove(game, move, aiColor);
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }
    
    // Execute the best move
    const result = this.validateAndExecuteMove(game, bestMove.from, bestMove.to, aiColor);
    
    if (result.success) {
      // Update game state
      game.gameState.currentPlayer = aiColor === 'white' ? 'black' : 'white';
      game.gameState.turn++;
      game.gameState.fullMoveNumber = Math.ceil(game.gameState.turn / 2);
      
      // Check for game end conditions
      const gameEnd = this.checkGameEnd(game);
      if (gameEnd.ended) {
        game.gameState.gameStatus = gameEnd.status;
        game.gameState.winner = gameEnd.winner;
      }
      
      return {
        success: true,
        move: result.move,
        gameState: this.getPublicGameState(game.gameState)
      };
    }
    
    return result;
  }
  
  // Evaluate a move based on piece values and positional factors
  evaluateMove(game, move, aiColor) {
    let score = 0;
    
    // Basic piece values
    const pieceValues = {
      'p': 10, 'P': 10, // Pawn
      'n': 30, 'N': 30, // Knight
      'b': 30, 'B': 30, // Bishop
      'r': 50, 'R': 50, // Rook
      'q': 90, 'Q': 90, // Queen
      'k': 900, 'K': 900 // King
    };
    
    // Check if this move captures a piece
    const [toRow, toCol] = move.to;
    const capturedPiece = game.gameState.board[toRow][toCol];
    if (capturedPiece) {
      score += pieceValues[capturedPiece] * 10; // Prioritize captures
    }
    
    // Bonus for central control
    const centerSquares = [
      [3, 3], [3, 4], [4, 3], [4, 4]
    ];
    if (centerSquares.some(([r, c]) => r === toRow && c === toCol)) {
      score += 5; // Bonus for controlling center
    }
    
    // Bonus for development (for pawns and pieces moving forward)
    const piece = move.piece;
    if (piece.toLowerCase() === 'p') { // Pawn
      // Pawns advancing toward promotion
      if (aiColor === 'white') {
        score += (6 - toRow) * 2; // Higher value for moving up the board
      } else {
        score += (toRow - 1) * 2; // Higher value for moving down the board
      }
    }
    
    // Penalize moves that put own king in check or expose king
    // (This would require a more sophisticated check evaluation)
    
    return score;
  }
  
  // Create different AI difficulty levels
  createAIGame(humanPlayerId, difficulty = 'medium', options = {}) {
    const aiPlayerId = `ai_${difficulty}_${Date.now()}`;
    
    // Create a standard game with human as white and AI as black
    const game = this.createGame(humanPlayerId, aiPlayerId, options);
    
    // Store AI difficulty for use in move selection
    game.aiDifficulty = difficulty;
    
    return game;
  }
  
  // Enhanced AI move based on difficulty
  makeAIMove(gameId) {
    const game = this.activeGames.get(gameId);
    if (!game || game.gameState.gameStatus !== 'active') return null;
    
    const aiColor = game.gameState.currentPlayer;
    const possibleMoves = this.getAllValidMoves(game, aiColor);
    
    if (possibleMoves.length === 0) {
      return null; // No moves available
    }
    
    let selectedMove;
    
    // Different strategies based on difficulty
    switch(game.aiDifficulty) {
      case 'easy':
        // 80% random move, 20% best move
        if (Math.random() < 0.8) {
          selectedMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
        } else {
          selectedMove = this.selectBestMove(game, possibleMoves, aiColor);
        }
        break;
        
      case 'medium':
        // 50% random move, 50% best move
        if (Math.random() < 0.5) {
          selectedMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
        } else {
          selectedMove = this.selectBestMove(game, possibleMoves, aiColor);
        }
        break;
        
      case 'hard':
        // Always select best move, consider multiple moves ahead
        selectedMove = this.selectBestMove(game, possibleMoves, aiColor);
        break;
        
      case 'expert':
        // Use minimax algorithm with deeper search
        selectedMove = this.selectBestMoveWithLookahead(game, possibleMoves, aiColor);
        break;
        
      default:
        selectedMove = this.selectBestMove(game, possibleMoves, aiColor);
    }
    
    // Execute the selected move
    const result = this.validateAndExecuteMove(game, selectedMove.from, selectedMove.to, aiColor);
    
    if (result.success) {
      // Update game state
      game.gameState.currentPlayer = aiColor === 'white' ? 'black' : 'white';
      game.gameState.turn++;
      game.gameState.fullMoveNumber = Math.ceil(game.gameState.turn / 2);
      
      // Check for game end conditions
      const gameEnd = this.checkGameEnd(game);
      if (gameEnd.ended) {
        game.gameState.gameStatus = gameEnd.status;
        game.gameState.winner = gameEnd.winner;
      }
      
      return {
        success: true,
        move: result.move,
        gameState: this.getPublicGameState(game.gameState)
      };
    }
    
    return result;
  }
  
  // Select the best move based on evaluation
  selectBestMove(game, possibleMoves, aiColor) {
    let bestMove = possibleMoves[0];
    let bestScore = -Infinity;
    
    for (const move of possibleMoves) {
      // Create a temporary game state to evaluate the move
      const tempGame = this.cloneGameState(game);
      const result = this.validateAndExecuteMove(tempGame, move.from, move.to, aiColor);
      
      if (result.success) {
        const score = this.evaluateBoard(tempGame, aiColor);
        if (score > bestScore) {
          bestScore = score;
          bestMove = move;
        }
      }
    }
    
    return bestMove;
  }
  
  // Select the best move with lookahead (simplified minimax)
  selectBestMoveWithLookahead(game, possibleMoves, aiColor) {
    let bestMove = possibleMoves[0];
    let bestScore = -Infinity;
    
    for (const move of possibleMoves) {
      // Create a deep copy of the game to simulate
      const tempGame = this.cloneGameState(game);
      const result = this.validateAndExecuteMove(tempGame, move.from, move.to, aiColor);
      
      if (result.success) {
        // Evaluate the resulting position after opponent's response
        const opponentColor = aiColor === 'white' ? 'black' : 'white';
        const opponentMoves = this.getAllValidMoves(tempGame, opponentColor);
        let worstScoreForUs = Infinity;
        
        // Consider the best response from opponent
        for (const opponentMove of opponentMoves) {
          const tempGame2 = this.cloneGameState(tempGame);
          const result2 = this.validateAndExecuteMove(tempGame2, opponentMove.from, opponentMove.to, opponentColor);
          
          if (result2.success) {
            const score = this.evaluateBoard(tempGame2, aiColor);
            if (score < worstScoreForUs) {
              worstScoreForUs = score;
            }
          }
        }
        
        // Our score is the worst possible outcome after opponent's move
        if (worstScoreForUs > bestScore) {
          bestScore = worstScoreForUs;
          bestMove = move;
        }
      }
    }
    
    return bestMove;
  }
  
  // Evaluate board position from the perspective of the given color
  evaluateBoard(game, color) {
    let score = 0;
    
    // Basic piece values
    const pieceValues = {
      'p': 10, 'P': 10, // Pawn
      'n': 30, 'N': 30, // Knight
      'b': 30, 'B': 30, // Bishop
      'r': 50, 'R': 50, // Rook
      'q': 90, 'Q': 90, // Queen
      'k': 900, 'K': 900 // King
    };
    
    // Count material for each side
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = game.gameState.board[row][col];
        if (piece) {
          const pieceColor = this.getPieceColor(piece);
          const value = pieceValues[piece];
          
          if (pieceColor === color) {
            score += value;
          } else {
            score -= value; // Opponent's piece
          }
        }
      }
    }
    
    // Add positional bonuses
    // Center control
    const centerSquares = [[3,3], [3,4], [4,3], [4,4]];
    for (const [row, col] of centerSquares) {
      const piece = game.gameState.board[row][col];
      if (piece) {
        const pieceColor = this.getPieceColor(piece);
        if (pieceColor === color) {
          score += 5; // Bonus for controlling center
        } else {
          score -= 5; // Penalty for opponent controlling center
        }
      }
    }
    
    return score;
  }
  
  // Clone game state for simulation
  cloneGameState(game) {
    const clonedGame = JSON.parse(JSON.stringify(game));
    // Reset the activeGames mapping since we're just cloning for evaluation
    return {
      ...clonedGame,
      gameState: {
        ...clonedGame.gameState,
        board: this.cloneBoard(clonedGame.gameState.board)
      }
    };
  }
  
  // Get AI difficulty levels
  getDifficultyLevels() {
    return [
      { id: 'easy', name: 'Beginner', description: 'Makes obvious mistakes, good for learning' },
      { id: 'medium', name: 'Intermediate', description: 'Decent player, uses basic strategy' },
      { id: 'hard', name: 'Advanced', description: 'Strong player, thinks several moves ahead' },
      { id: 'expert', name: 'Expert', description: 'Chess master, uses advanced tactics' }
    ];
  }

  // Get all valid moves for a player (simplified)
  getAllValidMoves(game, playerColor) {
    const moves = [];
    const board = game.gameState.board;
    
    // Check every square on the board
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && this.getPieceColor(piece) === playerColor) {
          // Try moving to every other square
          for (let toRow = 0; toRow < 8; toRow++) {
            for (let toCol = 0; toCol < 8; toCol++) {
              if (this.isValidMove(game, [row, col], [toRow, toCol], piece)) {
                moves.push({
                  from: [row, col],
                  to: [toRow, toCol],
                  piece: piece
                });
              }
            }
          }
        }
      }
    }
    
    return moves;
  }

  // Execute bot actions for chess
  executeBotActions(gameId, playerId, actions) {
    const results = [];
    
    for (const action of actions) {
      if (action.type === 'move') {
        const result = this.makeMove(gameId, playerId, action.from, action.to);
        results.push(result);
      }
    }
    
    return { success: true, results };
  }
  
  // Advanced bot programming interface with secure execution
  executeBotMove(gameId, playerId, botCode) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    const playerColor = this.getPlayerColor(game, playerId);
    if (!playerColor) return { success: false, error: 'Player not in game' };
    
    // Create a safe execution environment for the bot
    const botAPI = this.createBotAPI(game, playerColor);
    
    // Use VM2 for secure execution - import here to avoid issues
    const { VM } = require('vm2');
    
    const vm = new VM({
      timeout: 1000, // 1 second timeout
      sandbox: {
        board: game.gameState.board,
        color: playerColor,
        history: game.gameState.moveHistory,
        getValidMoves: () => this.getAllValidMoves(game, playerColor),
        ...botAPI // Include the safe bot API methods
      },
      builtin: [],  // Don't allow any built-in modules
      external: false,       // Don't allow external modules
      allowAsync: false      // Disallow async operations
    });
    
    try {
      // Execute the bot code in the secure sandbox
      const result = vm.run(botCode);
      
      // The result should be a move object
      const possibleMoves = this.getAllValidMoves(game, playerColor);
      
      if (result && result.from && result.to) {
        // Validate the move is in possible moves
        if (possibleMoves.some(move => 
          move.from[0] === result.from[0] && 
          move.from[1] === result.from[1] && 
          move.to[0] === result.to[0] && 
          move.to[1] === result.to[1])) {
          
          return this.makeMove(gameId, playerId, result.from, result.to);
        } else {
          return { success: false, error: 'Invalid move returned by bot' };
        }
      } else {
        return { success: false, error: 'Bot did not return a valid move' };
      }
    } catch (error) {
      return { success: false, error: `Bot execution error: ${this.sanitizeError(error.message)}` };
    }
  }
  
  // Sanitize error messages to prevent exposing internal information
  sanitizeError(errorMessage) {
    // Remove file paths and internal function names
    return errorMessage
      .replace(/\/.*?\//g, '[PATH_REDACTED]/')  // Remove file paths
      .replace(/\b[\w\d_]{10,}\b/g, '[IDENTIFIER]') // Remove long identifiers that might be internal
      .replace(/eval at <anonymous>/g, 'eval')
      .substring(0, 500); // Limit error message length
  }
  
  // Create API for bot programming
  createBotAPI(game, playerColor) {
    const self = this;
    
    return {
      // Board state information
      board: game.gameState.board,
      playerColor: playerColor,
      opponentColor: playerColor === 'white' ? 'black' : 'white',
      turn: game.gameState.turn,
      moveHistory: [...game.gameState.moveHistory],
      
      // Available moves
      getValidMoves: () => {
        return self.getAllValidMoves(game, playerColor);
      },
      
      // Piece evaluation
      getPieceValue: (piece) => {
        const values = { 'p': 1, 'n': 3, 'b': 3, 'r': 5, 'q': 9, 'k': 0 };
        return values[piece.toLowerCase()] || 0;
      },
      
      // Position evaluation
      evaluatePosition: () => {
        return self.evaluateBoard(game, playerColor);
      },
      
      // Check if position is under attack
      isSquareAttacked: (row, col, byColor) => {
        // Simplified version - in a real implementation this would check if 
        // any opponent piece can capture this square
        return false;
      },
      
      // Get piece positions
      getPieces: (color) => {
        const pieces = [];
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
            const piece = game.gameState.board[row][col];
            if (piece && self.getPieceColor(piece) === color) {
              pieces.push({ 
                type: piece.toLowerCase(), 
                row, 
                col, 
                piece 
              });
            }
          }
        }
        return pieces;
      },
      
      // Get king position
      getKingPosition: (color) => {
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
            const piece = game.gameState.board[row][col];
            if (piece && piece.toLowerCase() === 'k' && self.getPieceColor(piece) === color) {
              return { row, col };
            }
          }
        }
        return null;
      },
      
      // Check for check/checkmate
      isInCheck: (color) => {
        // Simplified - in a real implementation this would check if king is in check
        return false;
      },
      
      // Utility functions
      cloneBoard: () => {
        return self.cloneBoard(game.gameState.board);
      },
      
      // Time control information
      timeLeft: game.gameState.clock[playerColor],
      
      // Piece movement notation
      notationToPosition: (notation) => {
        // Convert algebraic notation (e.g., 'e4') to array indices
        if (notation.length !== 2) return null;
        const col = notation.charCodeAt(0) - 'a'.charCodeAt(0);
        const row = 8 - parseInt(notation[1]);
        if (row < 0 || row > 7 || col < 0 || col > 7) return null;
        return [row, col];
      }
    };
  }
  
  // Get active game
  getGame(gameId) {
    return this.activeGames.get(gameId);
  }

  // Get game templates
  getGameTemplates() {
    return Array.from(this.gameTemplates.values());
  }

  // Clone board to avoid reference issues
  cloneBoard(board) {
    return board.map(row => [...row]);
  }

  // Generate a unique game ID
  generateGameId() {
    return `chess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = new ChessGameService();