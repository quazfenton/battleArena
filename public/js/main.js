// Main Application Logic
class ArcadeApp {
  constructor() {
    this.socket = io();
    this.playerName = '';
    this.currentGame = null;
    this.currentGameType = null;
    this.phaserGame = null;
    
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupSocketListeners();
    this.loadStats();
    
    // Load stats every 5 seconds
    setInterval(() => this.loadStats(), 5000);
  }

  setupEventListeners() {
    // Game card clicks
    document.querySelectorAll('.game-card').forEach(card => {
      card.addEventListener('click', () => {
        const gameType = card.dataset.game;
        this.joinLobby(gameType);
      });
    });

    // Lobby controls
    document.getElementById('start-game-btn').addEventListener('click', () => {
      this.socket.emit('start-game');
    });

    document.getElementById('leave-lobby-btn').addEventListener('click', () => {
      this.leaveLobby();
    });

    // Leaderboard
    document.getElementById('view-leaderboard-btn').addEventListener('click', () => {
      this.showLeaderboard();
    });

    document.getElementById('back-to-menu-btn').addEventListener('click', () => {
      this.showScreen('main-menu');
    });

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.loadLeaderboard(btn.dataset.game);
      });
    });
  }

  setupSocketListeners() {
    this.socket.on('joined-lobby', (data) => {
      this.currentGameType = data.gameType;
      this.showScreen('lobby-screen');
      document.getElementById('lobby-title').textContent = `${this.formatGameName(data.gameType)} Lobby`;
    });

    this.socket.on('lobby-updated', (data) => {
      this.updateLobby(data);
    });

    this.socket.on('game-started', (data) => {
      this.startGame(data);
    });

    this.socket.on('player-input', (data) => {
      if (this.phaserGame && this.phaserGame.scene.scenes[0]) {
        this.phaserGame.scene.scenes[0].handleRemoteInput(data);
      }
    });

    this.socket.on('game-ended', (data) => {
      this.endGame(data);
    });

    this.socket.on('player-disconnected', (data) => {
      this.showNotification(`${data.playerName} disconnected`);
    });

    this.socket.on('error', (data) => {
      alert(data.message);
    });
  }

  joinLobby(gameType) {
    const nameInput = document.getElementById('player-name');
    this.playerName = nameInput.value.trim() || `Player${Math.floor(Math.random() * 1000)}`;
    nameInput.value = this.playerName;

    this.socket.emit('join-lobby', {
      playerName: this.playerName,
      gameType: gameType
    });
  }

  leaveLobby() {
    this.socket.emit('leave-lobby');
    this.showScreen('main-menu');
  }

  updateLobby(data) {
    const playersList = document.getElementById('lobby-players');
    playersList.innerHTML = '<h3 style="font-size: 0.8rem; margin-bottom: 1rem;">Players:</h3>';
    
    data.players.forEach(player => {
      const playerDiv = document.createElement('div');
      playerDiv.className = 'player-item';
      playerDiv.textContent = player.name;
      playersList.appendChild(playerDiv);
    });

    const startBtn = document.getElementById('start-game-btn');
    startBtn.disabled = !data.canStart;
  }

  startGame(data) {
    this.showScreen('game-screen');
    
    // Find player index
    const playerIndex = data.players.findIndex(p => p.id === this.socket.id);
    
    // Initialize appropriate game
    const gameContainer = document.getElementById('game-container');
    gameContainer.innerHTML = '';

    const GameClass = this.getGameClass(data.gameType);
    this.phaserGame = new GameClass(
      gameContainer,
      this.socket,
      data.players,
      playerIndex,
      this.playerName
    );
  }

  endGame(data) {
    this.showNotification('Game Over!');
    
    // Show results
    setTimeout(() => {
      if (this.phaserGame) {
        this.phaserGame.destroy();
        this.phaserGame = null;
      }
      this.showScreen('main-menu');
    }, 3000);
  }

  getGameClass(gameType) {
    const games = {
      'space-invaders': SpaceInvadersGame,
      'pong': PongGame,
      'snake': SnakeGame,
      'breakout': BreakoutGame,
      'tetris': TetrisGame,
      'asteroids': AsteroidsGame,
      'pacman': PacManGame,
      'racing': RacingGame,
      'tank-battle': TankBattleGame
    };
    return games[gameType] || SpaceInvadersGame;
  }

  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
  }

  formatGameName(gameType) {
    return gameType.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  async loadStats() {
    try {
      const response = await fetch('/api/stats');
      const data = await response.json();
      document.getElementById('online-count').textContent = data.activePlayers;
      document.getElementById('games-count').textContent = data.activeGames;
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }

  async showLeaderboard() {
    this.showScreen('leaderboard-screen');
    const activeTab = document.querySelector('.tab-btn.active');
    await this.loadLeaderboard(activeTab.dataset.game);
  }

  async loadLeaderboard(gameType) {
    try {
      const response = await fetch(`/api/leaderboard/${gameType}`);
      const data = await response.json();
      
      const container = document.getElementById('leaderboard-content');
      container.innerHTML = '';

      if (data.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px; color: #888;">No scores yet. Be the first!</p>';
        return;
      }

      data.forEach((entry, index) => {
        const entryDiv = document.createElement('div');
        entryDiv.className = `leaderboard-entry rank-${index + 1}`;
        entryDiv.innerHTML = `
          <span class="leaderboard-rank">#${index + 1}</span>
          <span class="leaderboard-name">${entry.playerName}</span>
          <span class="leaderboard-score">${entry.score.toLocaleString()}</span>
        `;
        container.appendChild(entryDiv);
      });
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    }
  }

  showNotification(message) {
    // Simple notification - could be enhanced
    console.log('Notification:', message);
  }

  async submitScore(gameType, score) {
    try {
      await fetch(`/api/leaderboard/${gameType}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: this.playerName,
          score: score
        })
      });
    } catch (error) {
      console.error('Failed to submit score:', error);
    }
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.arcadeApp = new ArcadeApp();
});
