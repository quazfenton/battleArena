const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const path = require('path');
const compression = require('compression');
const helmet = require('helmet');
const config = require('./config');
const GameManager = require('./src/server/GameManager');
const LeaderboardManager = require('./src/server/LeaderboardManager');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, config.websocket);

// Middleware
app.use(compression());
app.use(helmet({
  contentSecurityPolicy: false, // Allow inline scripts for Phaser
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Managers
const gameManager = new GameManager(io);
const leaderboardManager = new LeaderboardManager();

// REST API Routes
app.get('/api/stats', (req, res) => {
  res.json({
    activePlayers: gameManager.getActivePlayerCount(),
    activeGames: gameManager.getActiveGameCount(),
    leaderboards: leaderboardManager.getAllLeaderboards()
  });
});

app.get('/api/leaderboard/:game', (req, res) => {
  const { game } = req.params;
  const leaderboard = leaderboardManager.getLeaderboard(game);
  res.json(leaderboard);
});

app.post('/api/leaderboard/:game', (req, res) => {
  const { game } = req.params;
  const { playerName, score } = req.body;
  
  if (!playerName || typeof score !== 'number') {
    return res.status(400).json({ error: 'Invalid data' });
  }
  
  const entry = leaderboardManager.addScore(game, playerName, score);
  res.json(entry);
});

// WebSocket Connection Handling
io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);
  
  socket.on('join-lobby', (data) => {
    const { playerName, gameType } = data;
    gameManager.joinLobby(socket, playerName, gameType);
  });
  
  socket.on('leave-lobby', () => {
    gameManager.leaveLobby(socket);
  });
  
  socket.on('start-game', () => {
    gameManager.startGame(socket);
  });
  
  socket.on('game-input', (data) => {
    gameManager.handleGameInput(socket, data);
  });
  
  socket.on('game-over', (data) => {
    gameManager.handleGameOver(socket, data);
    if (data.score) {
      leaderboardManager.addScore(data.gameType, data.playerName, data.score);
    }
  });
  
  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);
    gameManager.handleDisconnect(socket);
  });
});

// Start server
server.listen(config.server.port, config.server.host, () => {
  console.log('🕹️  ========================================');
  console.log('🕹️  LOCAL LAN ARCADE');
  console.log('🕹️  ========================================');
  console.log(`🕹️  Server running on http://${config.server.host}:${config.server.port}`);
  console.log('🕹️  Share your local IP with players!');
  console.log('🕹️  ========================================');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
