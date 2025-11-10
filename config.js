module.exports = {
  server: {
    port: process.env.PORT || 3000,
    host: process.env.HOST || '0.0.0.0'
  },
  
  games: {
    maxPlayersPerGame: 4,
    lobbyTimeout: 60000, // 1 minute
    gameTimeout: 300000  // 5 minutes
  },
  
  leaderboard: {
    maxEntries: 100,
    persistInterval: 30000 // Save every 30 seconds if using file storage
  },
  
  websocket: {
    pingInterval: 25000,
    pingTimeout: 5000,
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  }
};
