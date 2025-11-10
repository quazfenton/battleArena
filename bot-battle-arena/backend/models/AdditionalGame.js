// backend/models/AdditionalGame.js
class AdditionalGame {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.game_uuid = data.game_uuid || this.generateUUID();
    this.game_type = data.gameType;
    this.player_ids = data.playerIds;
    this.status = data.status || 'active';
    this.game_mode = data.gameMode || 'classic';
    this.game_config = data.gameConfig || {};
    this.game_state = data.gameState || {};
    this.result_data = data.resultData || {};
    this.duration_seconds = data.durationSeconds;
    this.created_at = data.createdAt || new Date();
    this.completed_at = data.completedAt;
    this.created_by = data.createdBy;
  }

  // Generate a unique game ID
  generateId() {
    return `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Generate a UUID for the game
  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // Get the game state for a specific player
  getPlayerState(playerId) {
    // This would return a view of the game state appropriate for the player
    // For security, we only return information relevant to the player
    const isPlayer = this.player_ids.includes(playerId);
    
    if (!isPlayer) {
      return {
        id: this.id,
        gameType: this.game_type,
        status: this.status,
        publicInfo: this.getPublicGameState()
      };
    }

    return {
      id: this.id,
      gameType: this.game_type,
      gameState: this.game_state,
      status: this.status,
      playerStatus: this.getPlayerStatus(playerId),
      options: this.game_config
    };
  }

  // Get public game state (information visible to spectators)
  getPublicGameState() {
    return {
      id: this.id,
      gameType: this.game_type,
      status: this.status,
      playerCount: this.player_ids.length,
      mode: this.game_mode,
      createdAt: this.created_at,
      players: this.player_ids.map(id => ({ id }))
    };
  }

  // Get player-specific status
  getPlayerStatus(playerId) {
    // Return player-specific status information
    const playerIndex = this.player_ids.indexOf(playerId);
    if (playerIndex === -1) return null;

    return {
      id: playerId,
      position: playerIndex,
      score: this.game_state.scores ? this.game_state.scores[playerIndex] : 0,
      status: this.game_state.playerStatuses ? this.game_state.playerStatuses[playerIndex] : 'active'
    };
  }

  // Update game state
  updateGameState(newState) {
    this.game_state = { ...this.game_state, ...newState };
    this.updated_at = new Date();
  }

  // Update game status
  updateStatus(status) {
    this.status = status;
    if (status === 'completed') {
      this.completed_at = new Date();
    }
    this.updated_at = new Date();
  }

  // Add a player to the game
  addPlayer(playerId) {
    if (this.player_ids.length < this.getMaxPlayers()) {
      this.player_ids.push(playerId);
      this.updated_at = new Date();
      return true;
    }
    return false;
  }

  // Remove a player from the game
  removePlayer(playerId) {
    const index = this.player_ids.indexOf(playerId);
    if (index !== -1) {
      this.player_ids.splice(index, 1);
      this.updated_at = new Date();
      return true;
    }
    return false;
  }

  // Get maximum number of players for game type
  getMaxPlayers() {
    switch(this.game_type) {
      case 'maze-runner':
        return 1;
      case 'capture-the-flag':
        return 4;
      case 'resource-war':
        return 6;
      case 'tower-defense':
        return 1;
      case 'trading-simulator':
        return 6;
      case 'word-search':
        return 1;
      case 'sokoban':
        return 1;
      case '2048':
        return 1;
      case 'minesweeper':
        return 1;
      case 'battleship':
        return 2;
      case 'connect-four':
        return 2;
      case 'chess':
        return 2;
      default:
        return 4; // Default to 4 players
    }
  }

  // Get minimum number of players
  getMinPlayers() {
    switch(this.game_type) {
      case 'maze-runner':
      case 'tower-defense':
      case 'word-search':
      case 'sokoban':
      case '2048':
      case 'minesweeper':
        return 1;
      case 'battleship':
      case 'connect-four':
      case 'chess':
      case 'capture-the-flag':
        return 2;
      case 'resource-war':
      case 'trading-simulator':
        return 2;
      default:
        return 2;
    }
  }

  // Validate player count
  isValidPlayerCount() {
    return this.player_ids.length >= this.getMinPlayers() && this.player_ids.length <= this.getMaxPlayers();
  }

  // Check if a player is valid for this game
  isValidPlayer(playerId) {
    return this.player_ids.includes(playerId);
  }

  // Execute an action in the game
  executeAction(playerId, action) {
    if (!this.isValidPlayer(playerId)) {
      return { success: false, error: 'Player not in game' };
    }

    if (this.status !== 'active') {
      return { success: false, error: 'Game is not active' };
    }

    // Process action based on game type
    try {
      switch(this.game_type) {
        case 'maze-runner':
          return this.executeMazeAction(action);
        case 'capture-the-flag':
          return this.executeCTFAction(action);
        case 'resource-war':
          return this.executeResourceWarAction(action);
        case 'tower-defense':
          return this.executeTowerDefenseAction(action);
        case '2048':
          return this.execute2048Action(action);
        case 'minesweeper':
          return this.executeMinesweeperAction(action);
        case 'battleship':
          return this.executeBattleshipAction(action);
        case 'connect-four':
          return this.executeConnectFourAction(action);
        default:
          return this.executeGenericAction(action);
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Execute maze-specific action
  executeMazeAction(action) {
    const { direction } = action;
    if (!['up', 'down', 'left', 'right'].includes(direction)) {
      return { success: false, error: 'Invalid direction for maze game' };
    }

    // This would move the player's bot in the maze
    // For now, we'll return a placeholder success
    return { 
      success: true, 
      action: { type: 'maze-move', direction, player: action.player },
      updatedState: this.game_state
    };
  }

  // Execute capture the flag action
  executeCTFAction(action) {
    const { actionType } = action;
    if (!['move', 'capture', 'defend', 'shoot', 'scan'].includes(actionType)) {
      return { success: false, error: 'Invalid action for CTF game' };
    }

    // Process the action based on type
    switch(actionType) {
      case 'move':
        return this.processMoveAction(action);
      case 'capture':
        return this.processCaptureAction(action);
      case 'defend':
        return this.processDefendAction(action);
      case 'shoot':
        return this.processShootAction(action);
      case 'scan':
        return this.processScanAction(action);
      default:
        return { success: false, error: 'Unknown action type' };
    }
  }

  // Execute resource war action
  executeResourceWarAction(action) {
    const { actionType } = action;
    if (!['collect', 'build', 'attack', 'upgrade', 'move'].includes(actionType)) {
      return { success: false, error: 'Invalid action for resource war game' };
    }

    // Process the action based on type
    switch(actionType) {
      case 'collect':
        return this.processCollectAction(action);
      case 'build':
        return this.processBuildAction(action);
      case 'attack':
        return this.processAttackAction(action);
      case 'upgrade':
        return this.processUpgradeAction(action);
      case 'move':
        return this.processMoveAction(action);
      default:
        return { success: false, error: 'Unknown action type' };
    }
  }

  // Execute tower defense action
  executeTowerDefenseAction(action) {
    const { actionType } = action;
    if (!['place_tower', 'upgrade_tower', 'sell_tower'].includes(actionType)) {
      return { success: false, error: 'Invalid action for tower defense game' };
    }

    // Process the action based on type
    switch(actionType) {
      case 'place_tower':
        return this.processPlaceTowerAction(action);
      case 'upgrade_tower':
        return this.processUpgradeTowerAction(action);
      case 'sell_tower':
        return this.processSellTowerAction(action);
      default:
        return { success: false, error: 'Unknown action type' };
    }
  }

  // Execute 2048 action
  execute2048Action(action) {
    const { direction } = action;
    if (!['up', 'down', 'left', 'right'].includes(direction)) {
      return { success: false, error: 'Invalid direction for 2048 game' };
    }

    // In a real implementation, this would process the 2048 move
    // For now, return placeholder success
    return { 
      success: true, 
      action: { type: '2048-move', direction },
      updatedState: this.game_state
    };
  }

  // Execute Minesweeper action
  executeMinesweeperAction(action) {
    const { actionType } = action;
    if (!['reveal', 'flag', 'unflag'].includes(actionType)) {
      return { success: false, error: 'Invalid action for minesweeper game' };
    }

    // Process the action based on type
    switch(actionType) {
      case 'reveal':
        return this.processRevealAction(action);
      case 'flag':
        return this.processFlagAction(action);
      case 'unflag':
        return this.processUnflagAction(action);
      default:
        return { success: false, error: 'Unknown action type' };
    }
  }

  // Execute Battleship action
  executeBattleshipAction(action) {
    const { actionType } = action;
    if (!['place_ship', 'attack', 'get_board'].includes(actionType)) {
      return { success: false, error: 'Invalid action for battleship game' };
    }

    // Process the action based on type
    switch(actionType) {
      case 'place_ship':
        return this.processPlaceShipAction(action);
      case 'attack':
        return this.processAttackAction(action);
      case 'get_board':
        return this.getBoardState();
      default:
        return { success: false, error: 'Unknown action type' };
    }
  }

  // Execute Connect Four action
  executeConnectFourAction(action) {
    const { actionType } = action;
    if (!['drop_piece'].includes(actionType)) {
      return { success: false, error: 'Invalid action for connect four game' };
    }

    // Process the action based on type
    switch(actionType) {
      case 'drop_piece':
        return this.processDropPieceAction(action);
      default:
        return { success: false, error: 'Unknown action type' };
    }
  }

  // Generic action processor for unknown game types
  executeGenericAction(action) {
    // Return success for generic actions that don't require specific logic
    return { 
      success: true, 
      action,
      updatedState: this.game_state
    };
  }

  // Process move action (used by multiple game types)
  processMoveAction(action) {
    const { from, to } = action;
    if (!from || !to || !Array.isArray(from) || !Array.isArray(to) || from.length !== 2 || to.length !== 2) {
      return { success: false, error: 'Invalid move: requires from and to positions' };
    }

    // Validate coordinates are within bounds
    if (from[0] < 0 || from[0] > 7 || from[1] < 0 || from[1] > 7 || 
        to[0] < 0 || to[0] > 7 || to[1] < 0 || to[1] > 7) {
      return { success: false, error: 'Coordinates out of bounds' };
    }

    // In a real implementation, this would update the game board
    // For now, return placeholder success
    return { 
      success: true, 
      action: { type: 'move', from, to },
      updatedState: this.game_state
    };
  }

  // Process collect resource action
  processCollectAction(action) {
    const { resourceType, position } = action;
    if (!resourceType || !position) {
      return { success: false, error: 'Resource type and position required' };
    }

    // In a real implementation, this would update resources
    return { 
      success: true, 
      action: { type: 'collect', resource: resourceType, position },
      updatedState: this.game_state
    };
  }

  // Process build structure action
  processBuildAction(action) {
    const { structureType, position } = action;
    if (!structureType || !position) {
      return { success: false, error: 'Structure type and position required' };
    }

    // In a real implementation, this would create a structure
    return { 
      success: true, 
      action: { type: 'build', structure: structureType, position },
      updatedState: this.game_state
    };
  }

  // Process attack action
  processAttackAction(action) {
    const { targetId, position } = action;
    if (!targetId && !position) {
      return { success: false, error: 'Either target ID or position required' };
    }

    // In a real implementation, this would process the attack
    return { 
      success: true, 
      action: { type: 'attack', targetId, position },
      updatedState: this.game_state
    };
  }

  // Process upgrade action
  processUpgradeAction(action) {
    const { targetId, level } = action;
    if (!targetId) {
      return { success: false, error: 'Target ID required' };
    }

    // In a real implementation, this would upgrade the target
    return { 
      success: true, 
      action: { type: 'upgrade', targetId, level: level || 1 },
      updatedState: this.game_state
    };
  }

  // Get complete game state (for authorized access)
  getCompleteGameState() {
    return {
      ...this.getPublicGameState(),
      gameState: this.game_state,
      resultData: this.result_data,
      durationSeconds: this.duration_seconds,
      completedAt: this.completed_at,
      createdBy: this.created_by
    };
  }
}

module.exports = AdditionalGame;