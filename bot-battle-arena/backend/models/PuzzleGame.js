// backend/models/PuzzleGame.js
class PuzzleGame {
  constructor(gameData) {
    this.id = gameData.id || this.generateId();
    this.user_id = gameData.userId;
    this.puzzle_id = gameData.puzzleId;
    this.game_state = gameData.gameState;
    this.options = gameData.options || {};
    this.created_at = gameData.createdAt || new Date();
    this.updated_at = new Date();
    this.constraints = gameData.constraints || {};
  }

  // Generate unique game ID
  generateId() {
    return `puzzle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Validate solution against puzzle requirements
  validateSolution(solutionCode) {
    // Count characters according to puzzle constraints
    const charCount = solutionCode.replace(/\s/g, '').length;
    
    if (this.constraints.maxChars && charCount > this.constraints.maxChars) {
      return {
        valid: false,
        error: `Solution too long: ${charCount} chars, max allowed: ${this.constraints.maxChars} chars`
      };
    }
    
    try {
      // Validate JavaScript syntax
      new Function(solutionCode);
      return { valid: true, charCount };
    } catch (error) {
      return { valid: false, error: `Invalid JavaScript syntax: ${error.message}` };
    }
  }

  // Execute solution in a safe context
  async executeSolution(solutionCode) {
    const validation = this.validateSolution(solutionCode);
    if (!validation.valid) {
      return validation;
    }
    
    // In a real implementation, we would execute in a secure VM
    // For now, return a placeholder result
    return {
      success: true,
      charCount: validation.charCount,
      result: null // Would contain execution result
    };
  }

  // Update game state
  updateGameState(newState) {
    this.game_state = { ...this.game_state, ...newState };
    this.updated_at = new Date();
  }

  // Get game state for player
  getPlayerState() {
    return {
      id: this.id,
      puzzleId: this.puzzle_id,
      gameState: this.game_state,
      options: this.options,
      updatedAt: this.updated_at
    };
  }

  // Check if puzzle is solved
  isSolved() {
    // Implementation depends on puzzle type
    // Would validate current state against solution
    return false;
  }

  // Get puzzle progress
  getProgress() {
    return {
      id: this.id,
      puzzleId: this.puzzle_id,
      status: this.game_state.status,
      movesMade: this.game_state.currentStep || 0,
      charCountUsed: this.game_state.charCountUsed || 0,
      isCompleted: this.game_state.status === 'completed',
      completedAt: this.game_state.completedAt
    };
  }

  // Convert to serializable JSON
  toJSON() {
    return {
      id: this.id,
      userId: this.user_id,
      puzzleId: this.puzzle_id,
      gameState: this.game_state,
      options: this.options,
      createdAt: this.created_at,
      updatedAt: this.updated_at,
      constraints: this.constraints
    };
  }
}

module.exports = PuzzleGame;