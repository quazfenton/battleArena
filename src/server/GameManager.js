const { v4: uuidv4 } = require('uuid');

class GameManager {
  constructor(io) {
    this.io = io;
    this.lobbies = new Map(); // gameType -> lobby
    this.games = new Map();   // gameId -> game instance
    this.players = new Map(); // socketId -> player info
  }

  joinLobby(socket, playerName, gameType) {
    // Remove player from any existing lobby
    this.leaveLobby(socket);

    const player = {
      id: socket.id,
      name: playerName,
      gameType: gameType,
      ready: false
    };

    this.players.set(socket.id, player);

    // Get or create lobby
    if (!this.lobbies.has(gameType)) {
      this.lobbies.set(gameType, {
        players: [],
        gameType: gameType,
        maxPlayers: this.getMaxPlayersForGame(gameType)
      });
    }

    const lobby = this.lobbies.get(gameType);
    lobby.players.push(player);

    // Join socket room
    socket.join(`lobby-${gameType}`);

    // Broadcast updated lobby
    this.io.to(`lobby-${gameType}`).emit('lobby-updated', {
      players: lobby.players.map(p => ({ id: p.id, name: p.name, ready: p.ready })),
      gameType: gameType,
      canStart: lobby.players.length >= this.getMinPlayersForGame(gameType)
    });

    socket.emit('joined-lobby', {
      lobbyId: `lobby-${gameType}`,
      gameType: gameType
    });
  }

  leaveLobby(socket) {
    const player = this.players.get(socket.id);
    if (!player) return;

    const lobby = this.lobbies.get(player.gameType);
    if (lobby) {
      lobby.players = lobby.players.filter(p => p.id !== socket.id);
      socket.leave(`lobby-${player.gameType}`);
      
      // Broadcast updated lobby
      this.io.to(`lobby-${player.gameType}`).emit('lobby-updated', {
        players: lobby.players.map(p => ({ id: p.id, name: p.name, ready: p.ready })),
        gameType: player.gameType,
        canStart: lobby.players.length >= this.getMinPlayersForGame(player.gameType)
      });

      // Clean up empty lobbies
      if (lobby.players.length === 0) {
        this.lobbies.delete(player.gameType);
      }
    }
  }

  startGame(socket) {
    const player = this.players.get(socket.id);
    if (!player) return;

    const lobby = this.lobbies.get(player.gameType);
    if (!lobby || lobby.players.length < this.getMinPlayersForGame(player.gameType)) {
      socket.emit('error', { message: 'Not enough players to start game' });
      return;
    }

    // Create new game instance
    const gameId = uuidv4();
    const game = {
      id: gameId,
      type: player.gameType,
      players: [...lobby.players],
      state: {},
      startTime: Date.now()
    };

    this.games.set(gameId, game);

    // Move all players to game room
    lobby.players.forEach(p => {
      const playerSocket = this.io.sockets.sockets.get(p.id);
      if (playerSocket) {
        playerSocket.leave(`lobby-${player.gameType}`);
        playerSocket.join(`game-${gameId}`);
        p.gameId = gameId;
      }
    });

    // Clear lobby
    this.lobbies.delete(player.gameType);

    // Start game
    this.io.to(`game-${gameId}`).emit('game-started', {
      gameId: gameId,
      gameType: game.type,
      players: game.players.map((p, index) => ({ 
        id: p.id, 
        name: p.name, 
        playerIndex: index 
      }))
    });
  }

  handleGameInput(socket, data) {
    const player = this.players.get(socket.id);
    if (!player || !player.gameId) return;

    const game = this.games.get(player.gameId);
    if (!game) return;

    // Broadcast input to all players in game
    socket.to(`game-${player.gameId}`).emit('player-input', {
      playerId: socket.id,
      input: data
    });
  }

  handleGameOver(socket, data) {
    const player = this.players.get(socket.id);
    if (!player || !player.gameId) return;

    const game = this.games.get(player.gameId);
    if (!game) return;

    // Broadcast game over to all players
    this.io.to(`game-${player.gameId}`).emit('game-ended', {
      winner: data.winner,
      scores: data.scores,
      stats: data.stats
    });

    // Clean up game
    game.players.forEach(p => {
      const playerSocket = this.io.sockets.sockets.get(p.id);
      if (playerSocket) {
        playerSocket.leave(`game-${player.gameId}`);
      }
      const playerData = this.players.get(p.id);
      if (playerData) {
        delete playerData.gameId;
      }
    });

    this.games.delete(player.gameId);
  }

  handleDisconnect(socket) {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Handle lobby disconnect
    this.leaveLobby(socket);

    // Handle game disconnect
    if (player.gameId) {
      const game = this.games.get(player.gameId);
      if (game) {
        socket.to(`game-${player.gameId}`).emit('player-disconnected', {
          playerId: socket.id,
          playerName: player.name
        });
      }
    }

    this.players.delete(socket.id);
  }

  getActivePlayerCount() {
    return this.players.size;
  }

  getActiveGameCount() {
    return this.games.size;
  }

  getMaxPlayersForGame(gameType) {
    const config = {
      'space-invaders': 4,
      'pong': 2,
      'snake': 4,
      'breakout': 1,
      'tetris': 1,
      'asteroids': 1,
      'pacman': 1,
      'racing': 1,
      'tank-battle': 4
    };
    return config[gameType] || 2;
  }

  getMinPlayersForGame(gameType) {
    const config = {
      'space-invaders': 1,
      'pong': 2,
      'snake': 1,
      'breakout': 1,
      'tetris': 1,
      'asteroids': 1,
      'pacman': 1,
      'racing': 1,
      'tank-battle': 1
    };
    return config[gameType] || 1;
  }
}

module.exports = GameManager;
