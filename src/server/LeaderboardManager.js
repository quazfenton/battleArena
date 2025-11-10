class LeaderboardManager {
  constructor() {
    this.leaderboards = {
      'space-invaders': [],
      'pong': [],
      'snake': [],
      'breakout': [],
      'tetris': [],
      'asteroids': [],
      'pacman': [],
      'racing': [],
      'tank-battle': []
    };
  }

  addScore(gameType, playerName, score) {
    if (!this.leaderboards[gameType]) {
      this.leaderboards[gameType] = [];
    }

    const entry = {
      playerName: playerName,
      score: score,
      timestamp: Date.now()
    };

    this.leaderboards[gameType].push(entry);
    
    // Sort by score descending
    this.leaderboards[gameType].sort((a, b) => b.score - a.score);
    
    // Keep top 100
    this.leaderboards[gameType] = this.leaderboards[gameType].slice(0, 100);

    return entry;
  }

  getLeaderboard(gameType, limit = 10) {
    const leaderboard = this.leaderboards[gameType] || [];
    return leaderboard.slice(0, limit);
  }

  getAllLeaderboards() {
    const result = {};
    for (const [gameType, scores] of Object.entries(this.leaderboards)) {
      result[gameType] = scores.slice(0, 10);
    }
    return result;
  }

  clearLeaderboard(gameType) {
    if (this.leaderboards[gameType]) {
      this.leaderboards[gameType] = [];
    }
  }
}

module.exports = LeaderboardManager;
