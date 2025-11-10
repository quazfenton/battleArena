const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');

require('dotenv').config();

// Import services - consolidated and deduplicated
const MatchStreamingService = require('./backend/services/MatchStreamingService');
const BotService = require('./backend/services/BotService');
const BattleService = require('./backend/services/BattleService');
const LeaderboardService = require('./backend/services/LeaderboardService');
const ReplayService = require('./backend/services/ReplayService');
const OfflineService = require('./backend/services/OfflineService');
const ChallengeService = require('./backend/services/ChallengeService');
const GameService = require('./backend/services/GameService');
const PuzzleGameService = require('./backend/services/PuzzleGameService');
const CompetitivePuzzleService = require('./backend/services/CompetitivePuzzleService');
const AdvancedGameModesService = require('./backend/services/AdvancedGameModesService');
const BombermanGameService = require('./backend/services/BombermanGameService');
const PacmanGameService = require('./backend/services/PacmanGameService');
const TetrisGameService = require('./backend/services/TetrisGameService');
const SnakeGameService = require('./backend/services/SnakeGameService');
const ChessGameService = require('./backend/services/ChessGameService');
const AdditionalGameService = require('./backend/services/AdditionalGameService');

// Import validation and utilities - consolidated and deduplicated
const logger = require('./backend/utils/logger');
const PerformanceMonitor = require('./backend/utils/performanceMonitor');
const {
  validateCreateGame,
  validateMakeMove,
  validateBotExecution,
  validateUserId,
  rateLimit: customRateLimit
} = require('./backend/utils/validationMiddleware');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Security and rate limiting middleware
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // Limit each IP to 100 requests per windowMs
});

app.use(limiter);
app.use(customRateLimit(200, 15 * 60 * 1000)); // Additional custom rate limiting

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increased limit for bot code
app.use(express.static(path.join(__dirname, 'frontend', 'build')));

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });
  next();
});

// Initialize services
const matchStreamingService = new MatchStreamingService(io);

// Health check endpoint
app.get('/api/status', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    services: {
      MatchStreamingService: matchStreamingService && matchStreamingService.running ? 'UP' : 'DOWN',
      BotService: !!BotService,
      LeaderboardService: !!LeaderboardService
    }
  });
});

// Initialize challenge service with socket.io
ChallengeService.setEmitter(io);

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'build', 'index.html'));
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'Bot Battle Arena Server is running!' });
});

// Bot management routes (protected)
app.get('/api/bots', authenticate, async (req, res) => {
  try {
    // Get the authenticated user's ID from the token
    const userId = req.user.userId;
    const userBots = await BotService.getUserBots(userId);
    res.json(userBots);
  } catch (error) {
    console.error('Error fetching user bots:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/bots', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId; // Get user ID from authenticated token
    const { name, code, language } = req.body;
    
    if (!name || !code) {
      return res.status(400).json({ error: 'Bot name and code are required' });
    }

    // Validate code before saving
    const validation = BotService.validateBotCode(code, language);
    if (!validation.valid) {
      return res.status(400).json({ error: `Invalid bot code: ${validation.error}` });
    }

    const bot = await BotService.createBot(userId, name, code, language);
    await BotService.saveBotToStorage(bot);
    
    res.json(bot);
  } catch (error) {
    console.error('Error creating bot:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/bots/:botId', authenticate, async (req, res) => {
  try {
    const requestingUserId = req.user.userId; // Get user ID from authenticated token
    const { botId } = req.params;
    const { name, code, language } = req.body;

    // First get the bot to check ownership
    const bot = await BotService.getBot(botId);
    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }

    // Check if the requesting user owns this bot
    if (bot.user_id !== requestingUserId) {  // Changed from userId to user_id
      return res.status(403).json({ error: 'You can only update your own bots' });
    }

    if (code) {
      // Validate code if it's being updated
      const validation = BotService.validateBotCode(code, language);
      if (!validation.valid) {
        return res.status(400).json({ error: `Invalid bot code: ${validation.error}` });
      }
    }

    const updatedBot = await BotService.updateBot(botId, { name, code, language });
    if (!updatedBot) {
      return res.status(404).json({ error: 'Bot not found' });
    }

    await BotService.saveBotToStorage(updatedBot);
    res.json(updatedBot);
  } catch (error) {
    console.error('Error updating bot:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/bots/:botId', authenticate, async (req, res) => {
  try {
    const requestingUserId = req.user.userId; // Get user ID from authenticated token
    const { botId } = req.params;
    
    // First get the bot to check ownership
    const bot = await BotService.getBot(botId);
    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }

    // Check if the requesting user owns this bot
    if (bot.user_id !== requestingUserId) {  // Changed from userId to user_id
      return res.status(403).json({ error: 'You can only delete your own bots' });
    }

    const deleted = await BotService.deleteBot(botId);
    
    if (!deleted) {
      return res.status(404).json({ error: 'Bot not found' });
    }

    res.json({ message: 'Bot deleted successfully' });
  } catch (error) {
    console.error('Error deleting bot:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Battle and matchmaking routes (protected)
app.post('/api/battles', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId; // Get user ID from authenticated token
    const { botIds, options } = req.body;
    const matchId = await BattleService.createBattle(userId, botIds, options);
    res.json({ matchId });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/battles/join', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId; // Get user ID from authenticated token
    const { matchId, botIds } = req.body;
    const result = await BattleService.joinBattle(userId, matchId, botIds);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/matchmaking', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId; // Get user ID from authenticated token
    const { botIds, gameMode } = req.body;
    const result = await BattleService.queueForMatchmaking(userId, botIds, gameMode);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/matchmaking', authenticate, (req, res) => {
  try {
    const userId = req.user.userId; // Get user ID from authenticated token
    const { gameMode } = req.body;
    const success = BattleService.cancelMatchmaking(userId, gameMode);
    if (success) {
      res.json({ message: 'Removed from matchmaking queue' });
    } else {
      res.status(404).json({ error: 'Not found in matchmaking queue' });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// API for creating matches
app.post('/api/matches', (req, res) => {
  const { botIds, gameMode } = req.body;
  if (!botIds || !Array.isArray(botIds) || botIds.length === 0) {
    return res.status(400).json({ error: 'Invalid bot IDs provided' });
  }

  const matchId = matchStreamingService.createMatch({ gameMode });
  
  // Add bots to the match
  botIds.forEach(botId => {
    const bot = BotService.getBot(botId);
    if (bot) {
      // If found in service, use it
      matchStreamingService.addBotToMatch(matchId, bot);
    } else {
      // Otherwise use a placeholder
      const placeholderBot = {
        id: botId,
        name: `Bot ${botId}`,
        code: 'moveForward();' // Placeholder code
      };
      matchStreamingService.addBotToMatch(matchId, placeholderBot);
    }
  });

  res.json({ matchId });
});

// Get public bots for casual play
app.get('/api/bots/public', (req, res) => {
  const publicBots = BotService.getPublicBots();
  res.json(publicBots);
});

// Offline/casual gameplay routes
app.get('/api/offline/bots', (req, res) => {
  const difficulty = req.query.difficulty || null;
  const bots = OfflineService.getOfflineBots(difficulty);
  res.json(bots);
});

app.get('/api/offline/difficulties', (req, res) => {
  const difficulties = OfflineService.getAvailableDifficulties();
  res.json(difficulties);
});

app.post('/api/offline/session', (req, res) => {
  try {
    const { userId, userBotIds, options } = req.body;
    const result = OfflineService.startOfflineSession(userId, userBotIds, options);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/offline/practice', (req, res) => {
  try {
    const { userId, userBotId, opponentBotId } = req.body;
    const result = OfflineService.createPracticeMatch(userId, userBotId, opponentBotId);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/offline/session/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const result = OfflineService.endOfflineSession(sessionId);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});



// Game service routes
app.get('/api/games', (req, res) => {
  const category = req.query.category || null;
  const gameMode = req.query.gameMode || null;
  const games = GameService.getGames(category, gameMode);
  res.json(games);
});

app.get('/api/games/:gameId', (req, res) => {
  const { gameId } = req.params;
  const game = GameService.getGame(gameId);
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  res.json(game);
});

app.post('/api/games/:gameId/session', (req, res) => {
  const { gameId } = req.params;
  const { playerIds, options } = req.body;
  
  if (!playerIds || !Array.isArray(playerIds) || playerIds.length === 0) {
    return res.status(400).json({ error: 'Player IDs are required' });
  }
  
  try {
    const session = GameService.createGameSession(gameId, playerIds, options);
    res.json(session);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/game-sessions/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = GameService.getGameSession(sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Game session not found' });
  }
  res.json(session);
});

app.put('/api/game-sessions/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const { gameState } = req.body;
  
  try {
    const session = GameService.updateGameSession(sessionId, gameState);
    if (!session) {
      return res.status(404).json({ error: 'Game session not found' });
    }
    res.json(session);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/game-sessions/:sessionId/end', (req, res) => {
  const { sessionId } = req.params;
  const { results } = req.body;
  
  try {
    const session = GameService.endGameSession(sessionId, results);
    if (!session) {
      return res.status(404).json({ error: 'Game session not found' });
    }
    res.json(session);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/games/:gameId/stats', (req, res) => {
  const { gameId } = req.params;
  const stats = GameService.getGameStats(gameId);
  if (!stats) {
    return res.status(404).json({ error: 'Game stats not found' });
  }
  res.json(stats);
});

// Puzzle game routes
app.post('/api/puzzles/:puzzleType/session', (req, res) => {
  const { puzzleType } = req.params;
  const { userId, options } = req.body;
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }
  
  try {
    const session = PuzzleGameService.createPuzzleSession(puzzleType, userId, options);
    res.json(session);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/puzzle-sessions/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = PuzzleGameService.getPuzzleSession(sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Puzzle session not found' });
  }
  res.json(session);
});

app.post('/api/puzzle-sessions/:sessionId/execute', (req, res) => {
  const { sessionId } = req.params;
  const { botCode } = req.body;
  
  if (!botCode) {
    return res.status(400).json({ error: 'Bot code is required' });
  }
  
  PuzzleGameService.executePuzzleSolution(sessionId, botCode)
    .then(result => {
      res.json(result);
    })
    .catch(error => {
      res.status(400).json({ error: error.message });
    });
});

app.get('/api/users/:userId/puzzle-solutions', (req, res) => {
  const { userId } = req.params;
  const solutions = PuzzleGameService.getUserSolutions(userId);
  res.json(solutions);
});

// Competitive puzzle routes
app.post('/api/competitions', (req, res) => {
  const { competitionType, options } = req.body;
  
  try {
    const competition = CompetitivePuzzleService.createCompetition(competitionType, options);
    res.json(competition);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/competitions', (req, res) => {
  const { status } = req.query;
  const competitions = CompetitivePuzzleService.getCompetitions(status);
  res.json(competitions);
});

app.get('/api/competitions/:competitionId', (req, res) => {
  const { competitionId } = req.params;
  const competition = CompetitivePuzzleService.getCompetition(competitionId);
  if (!competition) {
    return res.status(404).json({ error: 'Competition not found' });
  }
  res.json(competition);
});

app.post('/api/competitions/:competitionId/register', (req, res) => {
  const { competitionId } = req.params;
  const { userId } = req.body;
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }
  
  try {
    const competition = CompetitivePuzzleService.registerPlayer(competitionId, userId);
    res.json(competition);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/competitions/:competitionId/submit', (req, res) => {
  const { competitionId } = req.params;
  const { userId, puzzleId, solution, executionTime } = req.body;
  
  if (!userId || !puzzleId || !solution) {
    return res.status(400).json({ error: 'User ID, puzzle ID, and solution are required' });
  }
  
  try {
    const result = CompetitivePuzzleService.submitPuzzleSolution(competitionId, userId, puzzleId, solution, executionTime || 0);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/competitions/:competitionId/leaderboard', (req, res) => {
  const { competitionId } = req.params;
  const leaderboard = CompetitivePuzzleService.getLeaderboard(competitionId);
  res.json(leaderboard);
});

app.get('/api/competitions/:competitionId/results/:userId', (req, res) => {
  const { competitionId, userId } = req.params;
  const results = CompetitivePuzzleService.getPlayerResults(competitionId, userId);
  if (!results) {
    return res.status(404).json({ error: 'Player results not found' });
  }
  res.json(results);
});

// Advanced game modes routes
app.post('/api/tournaments', (req, res) => {
  const { tournamentType, options } = req.body;
  
  try {
    const tournament = AdvancedGameModesService.createTournament(tournamentType, options);
    res.json(tournament);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/tournaments', (req, res) => {
  const { status } = req.query;
  const tournaments = AdvancedGameModesService.getActiveTournaments(status);
  res.json(tournaments);
});

app.get('/api/tournaments/:tournamentId', (req, res) => {
  const { tournamentId } = req.params;
  const tournament = AdvancedGameModesService.getTournament(tournamentId);
  if (!tournament) {
    return res.status(404).json({ error: 'Tournament not found' });
  }
  res.json(tournament);
});

app.post('/api/tournaments/:tournamentId/register', (req, res) => {
  const { tournamentId } = req.params;
  const { userId, botId } = req.body;
  
  if (!userId || !botId) {
    return res.status(400).json({ error: 'User ID and Bot ID are required' });
  }
  
  try {
    const result = AdvancedGameModesService.registerPlayer(tournamentId, userId, botId);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/tournaments/:tournamentId/start', (req, res) => {
  const { tournamentId } = req.params;
  
  try {
    const tournament = AdvancedGameModesService.startTournament(tournamentId);
    res.json(tournament);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/tournaments/:tournamentId/matches/:matchId', (req, res) => {
  const { tournamentId, matchId } = req.params;
  const { results } = req.body;
  
  if (!results) {
    return res.status(400).json({ error: 'Match results are required' });
  }
  
  try {
    const result = AdvancedGameModesService.updateMatchResult(tournamentId, matchId, results);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/tournaments/:tournamentId/leaderboard', (req, res) => {
  const { tournamentId } = req.params;
  const leaderboard = AdvancedGameModesService.getTournamentLeaderboard(tournamentId);
  res.json(leaderboard);
});

// Bomberman game routes
app.post('/api/games/bomberman', (req, res) => {
  const { playerIds, options } = req.body;
  
  if (!playerIds || !Array.isArray(playerIds) || playerIds.length === 0) {
    return res.status(400).json({ error: 'Player IDs are required' });
  }
  
  try {
    const game = BombermanGameService.createGame(playerIds, options);
    res.json(game);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/games/bomberman/:gameId', (req, res) => {
  const { gameId } = req.params;
  const game = BombermanGameService.getGame(gameId);
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  res.json(game);
});

app.post('/api/games/bomberman/:gameId/move', (req, res) => {
  const { gameId } = req.params;
  const { playerId, direction } = req.body;
  
  if (!playerId || !direction) {
    return res.status(400).json({ error: 'Player ID and direction are required' });
  }
  
  const result = BombermanGameService.movePlayer(gameId, playerId, direction);
  if (result.success) {
    res.json(result);
  } else {
    res.status(400).json(result);
  }
});

app.post('/api/games/bomberman/:gameId/bomb', (req, res) => {
  const { gameId } = req.params;
  const { playerId } = req.body;
  
  if (!playerId) {
    return res.status(400).json({ error: 'Player ID is required' });
  }
  
  const result = BombermanGameService.placeBomb(gameId, playerId);
  if (result.success) {
    res.json(result);
  } else {
    res.status(400).json(result);
  }
});

app.post('/api/games/bomberman/:gameId/execute', (req, res) => {
  const { gameId } = req.params;
  const { botId, actions } = req.body;
  
  if (!botId || !actions || !Array.isArray(actions)) {
    return res.status(400).json({ error: 'Bot ID and actions are required' });
  }
  
  BombermanGameService.executeBotActions(gameId, botId, actions)
    .then(result => {
      res.json(result);
    })
    .catch(error => {
      res.status(400).json({ error: error.message });
    });
});

app.get('/api/games/bomberman/templates', (req, res) => {
  const templates = Array.from(BombermanGameService.gameTemplates.values());
  res.json(templates);
});

// Pacman game routes
app.post('/api/games/pacman', (req, res) => {
  const { playerId, options } = req.body;
  
  if (!playerId) {
    return res.status(400).json({ error: 'Player ID is required' });
  }
  
  try {
    const game = PacmanGameService.createGame(playerId, options);
    res.json(game);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/games/pacman/:gameId', (req, res) => {
  const { gameId } = req.params;
  const game = PacmanGameService.getGame(gameId);
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  res.json(game);
});

app.post('/api/games/pacman/:gameId/move', (req, res) => {
  const { gameId } = req.params;
  const { direction } = req.body;
  
  if (!direction) {
    return res.status(400).json({ error: 'Direction is required' });
  }
  
  const result = PacmanGameService.movePacman(gameId, direction);
  if (result.success) {
    res.json(result);
  } else {
    res.status(400).json(result);
  }
});

app.post('/api/games/pacman/:gameId/execute', (req, res) => {
  const { gameId } = req.params;
  const { actions } = req.body;
  
  if (!actions || !Array.isArray(actions)) {
    return res.status(400).json({ error: 'Actions are required' });
  }
  
  const result = PacmanGameService.executeBotActions(gameId, actions);
  res.json(result);
});

app.get('/api/games/pacman/templates', (req, res) => {
  const templates = PacmanGameService.getGameTemplates();
  res.json(templates);
});

// Tetris game routes
app.post('/api/games/tetris', (req, res) => {
  const { playerId, options } = req.body;
  
  if (!playerId) {
    return res.status(400).json({ error: 'Player ID is required' });
  }
  
  try {
    const game = TetrisGameService.createGame(playerId, options);
    res.json(game);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/games/tetris/:gameId', (req, res) => {
  const { gameId } = req.params;
  const game = TetrisGameService.getGame(gameId);
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  res.json(game);
});

app.post('/api/games/tetris/:gameId/move', (req, res) => {
  const { gameId } = req.params;
  const { direction } = req.body;
  
  if (!direction) {
    return res.status(400).json({ error: 'Direction is required' });
  }
  
  const result = TetrisGameService.movePiece(gameId, direction);
  if (result.success) {
    res.json(result);
  } else {
    res.status(400).json(result);
  }
});

app.post('/api/games/tetris/:gameId/rotate', (req, res) => {
  const { gameId } = req.params;
  
  const result = TetrisGameService.rotatePiece(gameId);
  if (result.success) {
    res.json(result);
  } else {
    res.status(400).json(result);
  }
});

app.post('/api/games/tetris/:gameId/hard_drop', (req, res) => {
  const { gameId } = req.params;
  
  const result = TetrisGameService.hardDrop(gameId);
  if (result.success) {
    res.json(result);
  } else {
    res.status(400).json(result);
  }
});

app.post('/api/games/tetris/:gameId/execute', (req, res) => {
  const { gameId } = req.params;
  const { actions } = req.body;
  
  if (!actions || !Array.isArray(actions)) {
    return res.status(400).json({ error: 'Actions are required' });
  }
  
  const result = TetrisGameService.executeBotActions(gameId, actions);
  res.json(result);
});

app.get('/api/games/tetris/templates', (req, res) => {
  const templates = TetrisGameService.getGameTemplates();
  res.json(templates);
});

// Snake game routes
app.post('/api/games/snake', (req, res) => {
  const { playerId, options } = req.body;
  
  if (!playerId) {
    return res.status(400).json({ error: 'Player ID is required' });
  }
  
  try {
    const game = SnakeGameService.createGame(playerId, options);
    res.json(game);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/games/snake/:gameId', (req, res) => {
  const { gameId } = req.params;
  const game = SnakeGameService.getGame(gameId);
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  res.json(game);
});

app.post('/api/games/snake/:gameId/direction', (req, res) => {
  const { gameId } = req.params;
  const { direction } = req.body;
  
  if (!direction) {
    return res.status(400).json({ error: 'Direction is required' });
  }
  
  const result = SnakeGameService.changeDirection(gameId, direction);
  if (result.success) {
    res.json(result);
  } else {
    res.status(400).json(result);
  }
});

app.post('/api/games/snake/:gameId/execute', (req, res) => {
  const { gameId } = req.params;
  const { actions } = req.body;
  
  if (!actions || !Array.isArray(actions)) {
    return res.status(400).json({ error: 'Actions are required' });
  }
  
  const result = SnakeGameService.executeBotActions(gameId, actions);
  res.json(result);
});

app.get('/api/games/snake/templates', (req, res) => {
  const templates = SnakeGameService.getGameTemplates();
  res.json(templates);
});

// Chess game routes
app.post('/api/games/chess', (req, res) => {
  const { player1Id, player2Id, options } = req.body;
  
  if (!player1Id || !player2Id) {
    return res.status(400).json({ error: 'Both player IDs are required' });
  }
  
  try {
    const game = ChessGameService.createGame(player1Id, player2Id, options);
    res.json(game);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/games/chess/:gameId', (req, res) => {
  const { gameId } = req.params;
  const game = ChessGameService.getGame(gameId);
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  res.json(game);
});

app.post('/api/games/chess/:gameId/move', (req, res) => {
  const { gameId } = req.params;
  const { playerId, from, to } = req.body;
  
  if (!playerId || !from || !to) {
    return res.status(400).json({ error: 'Player ID and move coordinates are required' });
  }
  
  const result = ChessGameService.makeMove(gameId, playerId, from, to);
  if (result.success) {
    res.json(result);
  } else {
    res.status(400).json(result);
  }
});

app.get('/api/games/chess/:gameId/state/:playerId', (req, res) => {
  const { gameId, playerId } = req.params;
  const state = ChessGameService.getPrivateGameState(gameId, playerId);
  if (!state) {
    return res.status(404).json({ error: 'Game or player not found' });
  }
  res.json(state);
});

app.post('/api/games/chess/:gameId/execute', (req, res) => {
  const { gameId } = req.params;
  const { playerId, actions } = req.body;
  
  if (!playerId || !actions || !Array.isArray(actions)) {
    return res.status(400).json({ error: 'Player ID and actions are required' });
  }
  
  const result = ChessGameService.executeBotActions(gameId, playerId, actions);
  res.json(result);
});

app.get('/api/games/chess/templates', (req, res) => {
  const templates = ChessGameService.getGameTemplates();
  res.json(templates);
});

// Chess AI routes
app.post('/api/games/chess/ai', (req, res) => {
  const { humanPlayerId, difficulty, options } = req.body;
  
  if (!humanPlayerId) {
    return res.status(400).json({ error: 'Human player ID is required' });
  }
  
  try {
    const game = ChessGameService.createAIGame(humanPlayerId, difficulty, options);
    res.json(game);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/games/chess/:gameId/ai-move', (req, res) => {
  const { gameId } = req.params;
  
  try {
    const result = ChessGameService.makeAIMove(gameId);
    if (result) {
      res.json(result);
    } else {
      res.status(400).json({ error: 'AI could not make a move' });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Advanced chess bot programming routes
app.post('/api/games/chess/:gameId/bot-move', (req, res) => {
  const { gameId } = req.params;
  const { playerId, botCode } = req.body;
  
  if (!playerId || !botCode) {
    return res.status(400).json({ error: 'Player ID and bot code are required' });
  }
  
  try {
    const result = ChessGameService.executeBotMove(gameId, playerId, botCode);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/games/chess/ai-difficulties', (req, res) => {
  const difficulties = ChessGameService.getDifficultyLevels();
  res.json(difficulties);
});

app.get('/api/games/chess/bot-api', (req, res) => {
  // Return documentation for the chess bot API
  const botAPI = {
    description: 'Chess bot programming API',
    functions: [
      {
        name: 'getValidMoves',
        description: 'Get all valid moves for current player',
        returns: 'Array of move objects with from and to positions'
      },
      {
        name: 'getPieceValue',
        description: 'Get the value of a chess piece',
        params: ['piece - character representing the piece'],
        returns: 'Numerical value of the piece'
      },
      {
        name: 'evaluatePosition',
        description: 'Evaluate the current board position',
        returns: 'Numerical score for the current player'
      },
      {
        name: 'getPieces',
        description: 'Get all pieces of the specified color',
        params: ['color - "white" or "black"'],
        returns: 'Array of piece objects with type, row, and col'
      },
      {
        name: 'getKingPosition',
        description: 'Get the position of the king of the specified color',
        params: ['color - "white" or "black"'],
        returns: 'Object with row and col properties'
      },
      {
        name: 'notationToPosition',
        description: 'Convert algebraic notation to array indices',
        params: ['notation - string like "e4"'],
        returns: 'Array with [row, col] indices'
      }
    ],
    example: `// Example chess bot code
function selectMove(board, color, history, getValidMoves) {
  const moves = getValidMoves();
  
  // Find captures first
  const captures = moves.filter(move => board[move.to[0]][move.to[1]] !== null);
  if (captures.length > 0) {
    return captures[0]; // Make first capture available
  }
  
  // Otherwise return first valid move
  return moves[0];
}`
  };
  
  res.json(botAPI);
});

// Games gallery route
app.get('/api/games', (req, res) => {
  const category = req.query.category || null;
  const difficulty = req.query.difficulty || null;
  const mode = req.query.mode || null;
  
  const filters = {};
  if (category) filters.category = category;
  if (difficulty) filters.difficulty = difficulty;
  if (mode) filters.mode = mode;
  
  const games = GameService.getGameTypes(filters);
  res.json(games);
});

app.get('/api/games/:gameId', (req, res) => {
  const { gameId } = req.params;
  const game = GameService.getGameType(gameId);
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  res.json(game);
});

app.post('/api/games/:gameId/start', (req, res) => {
  const { gameId } = req.params;
  const { playerIds, options } = req.body;
  
  if (!playerIds || !Array.isArray(playerIds) || playerIds.length === 0) {
    return res.status(400).json({ error: 'Player IDs are required' });
  }
  
  try {
    const game = GameService.createGame(gameId, playerIds, options);
    res.status(201).json(game);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/games/:gameId/action', (req, res) => {
  const { gameId } = req.params;
  const { playerId, action } = req.body;
  
  if (!playerId || !action) {
    return res.status(400).json({ error: 'Player ID and action are required' });
  }
  
  const result = GameService.executeBotAction(gameId, playerId, action);
  if (result.success) {
    res.json(result);
  } else {
    res.status(400).json(result);
  }
});

app.get('/api/games/:gameId/state/:playerId', (req, res) => {
  const { gameId, playerId } = req.params;
  const game = GameService.getGame(gameId);
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  
  const playerState = game.players.find(p => p.id === playerId);
  if (!playerState) {
    return res.status(404).json({ error: 'Player not in game' });
  }
  
  res.json({
    gameState: game.gameData,
    playerState: playerState
  });
});

// Chess leaderboard routes
app.get('/api/leaderboard/chess', (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const leaderboard = LeaderboardService.getChessLeaderboard(limit);
  res.json(leaderboard);
});

app.get('/api/leaderboard/chess/player/:playerId', (req, res) => {
  const { playerId } = req.params;
  const stats = LeaderboardService.getPlayerChessStats(playerId);
  if (!stats) {
    return res.status(404).json({ error: 'Player not found or no chess games played' });
  }
  res.json(stats);
});

// New games leaderboards
app.get('/api/leaderboard/:gameType', (req, res) => {
  const { gameType } = req.params;
  const limit = parseInt(req.query.limit) || 50;
  const leaderboard = LeaderboardService.getLeaderboardByGameType(gameType, limit);
  res.json(leaderboard);
});

app.get('/api/stats/user/:userId/:gameType', (req, res) => {
  const { userId, gameType } = req.params;
  try {
    const stats = GameService.getUserStats(userId, gameType);
    res.json(stats);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// Coding challenge routes
app.get('/api/challenges', (req, res) => {
  const { category, difficulty, search } = req.query;
  const filters = {};
  if (category) filters.category = category;
  if (difficulty) filters.difficulty = difficulty;
  if (search) filters.search = search;
  
  const challenges = ChallengeService.getChallenges(filters);
  res.json(challenges);
});

app.get('/api/challenges/:challengeId', (req, res) => {
  const { challengeId } = req.params;
  const challenge = ChallengeService.getChallenge(challengeId);
  if (!challenge) {
    return res.status(404).json({ error: 'Challenge not found' });
  }
  res.json(challenge);
});

app.post('/api/challenges/:challengeId/attempt', (req, res) => {
  const { challengeId } = req.params;
  const { userId, code } = req.body;
  
  if (!userId || !code) {
    return res.status(400).json({ error: 'User ID and code are required' });
  }
  
  try {
    const result = ChallengeService.attemptChallenge(userId, challengeId, code);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/challenges/:challengeId/execute', (req, res) => {
  const { challengeId } = req.params;
  const { userId, code } = req.body;
  
  if (!userId || !code) {
    return res.status(400).json({ error: 'User ID and code are required' });
  }
  
  try {
    const result = ChallengeService.executeChallenge(userId, challengeId, code);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/challenges/:challengeId/leaderboard', (req, res) => {
  const { challengeId } = req.params;
  const limit = parseInt(req.query.limit) || 10;
  const leaderboard = ChallengeService.getChallengeLeaderboard(challengeId, limit);
  res.json(leaderboard);
});

app.get('/api/users/:userId/challenges', (req, res) => {
  const { userId } = req.params;
  const completed = ChallengeService.getUserCompletedChallenges(userId);
  const attempted = ChallengeService.getUserAttemptedChallenges(userId);
  res.json({
    completed,
    attempted
  });
});

// Puzzle game routes
app.post('/api/puzzles/:puzzleId/session', (req, res) => {
  const { puzzleId } = req.params;
  const { userId, options } = req.body;
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }
  
  try {
    const game = PuzzleGameService.createPuzzleGame(userId, puzzleId, options);
    res.status(201).json(game);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/puzzles/:gameId/execute', (req, res) => {
  const { gameId } = req.params;
  const { code } = req.body;
  
  if (!code) {
    return res.status(400).json({ error: 'Code is required' });
  }
  
  try {
    const result = PuzzleGameService.executePuzzleSolution(gameId, code);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/puzzles/:puzzleId/leaderboard', (req, res) => {
  const { puzzleId } = req.params;
  const limit = parseInt(req.query.limit) || 10;
  const leaderboard = PuzzleGameService.getPuzzleLeaderboard(puzzleId, limit);
  res.json(leaderboard);
});

app.get('/api/puzzles', (req, res) => {
  const { category, difficulty, search } = req.query;
  const filters = {};
  if (category) filters.category = category;
  if (difficulty) filters.difficulty = difficulty;
  if (search) filters.search = search;
  
  const puzzles = PuzzleGameService.getAvailablePuzzles(filters);
  res.json(puzzles);
});

app.get('/api/puzzles/:puzzleId', (req, res) => {
  const { puzzleId } = req.params;
  const puzzle = PuzzleGameService.getPuzzle(puzzleId);
  if (!puzzle) {
    return res.status(404).json({ error: 'Puzzle not found' });
  }
  res.json(puzzle);
});

app.get('/api/users/:userId/puzzle-stats', (req, res) => {
  const { userId } = req.params;
  const stats = PuzzleGameService.getUserPuzzleStats(userId);
  res.json(stats);
});

// Additional games routes
app.get('/api/games/categories', (req, res) => {
  res.json([
    { id: 'chess', name: 'Chess Games', description: 'Various chess game modes and challenges' },
    { id: 'puzzles', name: 'Puzzle Games', description: 'Logic and programming puzzles' },
    { id: 'challenges', name: 'Coding Challenges', description: 'Character-limited coding challenges' },
    { id: 'strategy', name: 'Strategy Games', description: 'Turn-based strategy games' },
    { id: 'puzzle-games', name: 'Puzzle Games', description: 'Interactive puzzle-solving games' },
    { id: 'action', name: 'Action Games', description: 'Fast-paced action games with programming elements' },
    { id: 'simulation', name: 'Simulation Games', description: 'Economic and trading simulations' },
    { id: 'classic', name: 'Classic Games', description: 'Programming challenges based on classic games' }
  ]);
});

// Get games by category
app.get('/api/games/:categoryId', (req, res) => {
  const { categoryId } = req.params;
  
  switch(categoryId) {
    case 'chess':
      const chessGames = [
        { id: 'chess-standard', name: 'Standard Chess', description: 'Classic chess game' },
        { id: 'chess-blitz', name: 'Blitz Chess', description: '5-minute chess games' },
        { id: 'chess-960', name: 'Chess960', description: 'Fischer Random Chess' }
      ];
      res.json(chessGames);
      break;
    case 'puzzles':
      const puzzleGames = [
        { id: 'sudoku', name: 'Sudoku Solver', description: 'Solve Sudoku with minimal character count' },
        { id: '2048', name: '2048 Bot', description: 'Create AI for 2048 game' },
        { id: 'minesweeper', name: 'Minesweeper Solver', description: 'Create efficient minesweeper bot' }
      ];
      res.json(puzzleGames);
      break;
    case 'action':
      const actionGames = [
        { id: 'snake-ai', name: 'Snake AI Challenge', description: 'Program bot for highest score in Snake' },
        { id: 'tetris-ai', name: 'Tetris AI Solver', description: 'Efficiently arrange falling blocks' },
        { id: 'maze-runner', name: 'Maze Runner', description: 'Navigate mazes with programming' }
      ];
      res.json(actionGames);
      break;
    case 'strategy':
      const strategyGames = [
        { id: 'battleship', name: 'Battleship Commander', description: 'Strategic ship placement' },
        { id: 'connect-four', name: 'Connect Four Master', description: 'Optimal connect four strategy' },
        { id: 'checkers', name: 'Checkers Champion', description: 'Checkers with AI programming' }
      ];
      res.json(strategyGames);
      break;
    case 'simulation':
      const simGames = [
        { id: 'trading-sim', name: 'Trading Bot', description: 'Algorithmic financial trading' },
        { id: 'resource-war', name: 'Resource War', description: 'Economic warfare simulation' }
      ];
      res.json(simGames);
      break;
    default:
      res.status(404).json({ error: 'Category not found' });
  }
});

// Create game session
app.post('/api/games/:gameId/session', (req, res) => {
  const { gameId } = req.params;
  const { playerIds, options } = req.body;
  
  if (!playerIds || !Array.isArray(playerIds) || playerIds.length === 0) {
    return res.status(400).json({ error: 'Player IDs are required' });
  }
  
  try {
    const session = GameService.createGameSession(gameId, playerIds, options);
    session.started_at = new Date();
    session.status = 'active';
    
    res.status(201).json(session);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get game session
app.get('/api/game-sessions/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = GameService.getGameSession(sessionId);
  
  if (!session) {
    return res.status(404).json({ error: 'Game session not found' });
  }
  
  res.json(session);
});

// Update game session
app.put('/api/game-sessions/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const updates = req.body;
  
  const session = GameService.updateGameSession(sessionId, updates);
  if (!session) {
    return res.status(404).json({ error: 'Game session not found' });
  }
  
  res.json(session);
});

// End game session
app.post('/api/game-sessions/:sessionId/end', (req, res) => {
  const { sessionId } = req.params;
  const { results } = req.body;
  
  const session = GameService.endGameSession(sessionId, results);
  if (!session) {
    return res.status(404).json({ error: 'Game session not found' });
  }
  
  res.json(session);
});

// Get game statistics
app.get('/api/games/:gameId/stats', (req, res) => {
  const { gameId } = req.params;
  const gameType = GameService.getGameType(gameId);
  if (!gameType) {
    return res.status(404).json({ error: 'Game type not found' });
  }
  
  const stats = {
    id: gameType.id,
    title: gameType.title,
    category: gameType.category,
    difficulty: gameType.difficulty,
    totalGames: gameType.stats ? gameType.stats.totalGames : 0,
    avgDuration: gameType.stats ? gameType.stats.avgDuration : 0,
    completionRate: gameType.stats ? gameType.stats.completionRate : 0,
    description: gameType.description
  };
  
  res.json(stats);
});

// Get user's game statistics
app.get('/api/users/:userId/games', (req, res) => {
  const { userId } = req.params;
  const { gameType } = req.query;
  
  // This would typically query the database for user game statistics
  // For now, we'll return mock data
  const mockStats = {
    userId,
    totalGamesPlayed: 42,
    gamesWon: 25,
    gamesLost: 15,
    gamesDrawn: 2,
    favoriteGames: [
      { id: 'chess', count: 18 },
      { id: 'maze-runner', count: 12 },
      { id: 'sudoku', count: 8 }
    ],
    achievements: [
      'Quick Thinker', 'Chess Master', 'Puzzle Solver', 'Code Golf Champion'
    ],
    rating: 1650,
    rank: 24
  };
  
  res.json(mockStats);
});

// Get global game statistics
app.get('/api/stats/games', (req, res) => {
  try {
    const allStats = GameService.getGameStats ? Array.from(GameService.getGameStats().entries()).map(([gameId, stats]) => ({
      gameId,
      ...stats
    })) : [];
    
    res.json(allStats);
  } catch (error) {
    console.error('Error getting game stats:', error);
    res.status(500).json({ error: 'Failed to retrieve game statistics' });
  }
});





// Initialize match streaming service
matchStreamingService.initialize();

// Set up WebSocket for real-time game events
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Bot Battle Arena server running on port ${PORT}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  matchStreamingService.cleanup();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  matchStreamingService.cleanup();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});



// Leaderboard routes
app.get('/api/leaderboard', (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const leaderboard = LeaderboardService.getGlobalLeaderboard(limit);
  res.json(leaderboard);
});

app.get('/api/leaderboard/user', (req, res) => {
  const userId = req.query.userId;
  const limit = parseInt(req.query.limit) || 10;
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }
  
  const leaderboard = LeaderboardService.getUserLeaderboard(userId, limit);
  res.json(leaderboard);
});

app.get('/api/bot-performance/:botId', (req, res) => {
  const { botId } = req.params;
  try {
    const performance = LeaderboardService.getBotPerformance(botId);
    res.json(performance);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// Replay routes
app.get('/api/replays/:matchId', (req, res) => {
  const { matchId } = req.params;
  try {
    const replay = ReplayService.getReplay(matchId);
    if (!replay) {
      return res.status(404).json({ error: 'Replay not found' });
    }
    res.json(replay);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

app.get('/api/replays/:matchId/analysis', (req, res) => {
  const { matchId } = req.params;
  try {
    const analysis = ReplayService.analyzeReplay(matchId);
    res.json(analysis);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

app.get('/api/replays/:matchId/highlights', (req, res) => {
  const { matchId } = req.params;
  const maxHighlights = parseInt(req.query.max) || 5;
  
  try {
    const highlights = ReplayService.generateHighlights(matchId, maxHighlights);
    res.json(highlights);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

app.get('/api/replays', (req, res) => {
  const replays = ReplayService.getAllReplays();
  res.json(replays);
});

// Additional Game Types Routes
app.get('/api/additional-games/types', (req, res) => {
  const gameTypes = AdditionalGameService.getAvailableGameTypes();
  res.json({ gameTypes });
});

app.post('/api/additional-games', (req, res) => {
  const { gameType, playerIds, options = {} } = req.body;
  
  if (!gameType || !playerIds || !Array.isArray(playerIds) || playerIds.length === 0) {
    return res.status(400).json({ 
      error: 'Game type and at least one player ID are required' 
    });
  }
  
  try {
    const game = AdditionalGameService.createGame(gameType, playerIds, options);
    res.status(201).json({
      success: true,
      game: {
        id: game.gameId,
        type: game.gameType,
        players: [game.player1Id, game.player2Id].filter(Boolean),
        status: game.gameState.status,
        createdAt: game.createdAt
      }
    });
  } catch (error) {
    res.status(400).json({ 
      error: error.message 
    });
  }
});

app.get('/api/additional-games/:gameId', (req, res) => {
  const { gameId } = req.params;
  const game = AdditionalGameService.getGame(gameId);
  
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  
  const userId = req.query.userId || null; // Optional user ID for private state
  const gameState = userId ? game.getPlayerState(userId) : game.getPublicState();
  
  res.json({
    success: true,
    game: gameState
  });
});

app.get('/api/additional-games', (req, res) => {
  const { gameType, player } = req.query;
  let games = AdditionalGameService.getActiveGames();
  
  if (gameType) {
    games = games.filter(game => game.gameType === gameType);
  }
  
  if (player) {
    games = games.filter(game => 
      game.player1Id === player || game.player2Id === player
    );
  }
  
  res.json({
    success: true,
    games: games.map(game => game.getPublicState())
  });
});

app.post('/api/additional-games/:gameId/move', (req, res) => {
  const { gameId } = req.params;
  const { playerId, action } = req.body;
  
  if (!playerId || !action) {
    return res.status(400).json({ 
      error: 'Player ID and action are required' 
    });
  }
  
  try {
    const result = AdditionalGameService.makeMove(gameId, playerId, action);
    
    if (result.success) {
      res.json({
        success: true,
        result
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({ 
      error: error.message 
    });
  }
});

app.put('/api/additional-games/:gameId/forfeit', (req, res) => {
  const { gameId } = req.params;
  const { playerId } = req.body;
  
  if (!playerId) {
    return res.status(400).json({ error: 'Player ID is required' });
  }
  
  try {
    const result = AdditionalGameService.forfeitGame(gameId, playerId);
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get game leaderboards
app.get('/api/additional-games/:gameType/leaderboard', (req, res) => {
  const { gameType } = req.params;
  const limit = parseInt(req.query.limit) || 10;
  
  try {
    const leaderboard = AdditionalGameService.getLeaderboard(gameType, limit);
    res.json({
      success: true,
      leaderboard,
      gameType,
      limit
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get player's game history
app.get('/api/additional-games/history/:playerId', (req, res) => {
  const { playerId } = req.params;
  const limit = parseInt(req.query.limit) || 20;
  const gameType = req.query.gameType || null;
  
  try {
    const history = AdditionalGameService.getPlayerGameHistory(playerId, { limit, gameType });
    res.json({
      success: true,
      history,
      playerId,
      limit
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Authentication routes
const authController = require('./backend/controllers/authController');
const { authenticate } = require('./backend/middleware/auth');
const { 
  registerValidation, 
  loginValidation, 
  updateProfileValidation 
} = require('./backend/middleware/validation/authValidation');

// Register
app.post('/api/auth/register', registerValidation, authController.register);

// Login
app.post('/api/auth/login', loginValidation, authController.login);

// Get user profile (protected)
app.get('/api/auth/profile', authenticate, authController.getProfile);

// Update user profile (protected)
app.put('/api/auth/profile', authenticate, updateProfileValidation, authController.updateProfile);

// Logout (client-side token removal)
app.post('/api/auth/logout', authenticate, authController.logout);

// Initialize match streaming service
matchStreamingService.initialize();

// Basic socket connection handling
io.on('connection', (socket) => {
  logger.info(`User connected: ${socket.id}`, { socketId: socket.id });

  socket.on('disconnect', () => {
    logger.info(`User disconnected: ${socket.id}`, { socketId: socket.id });
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error(`Unhandled error: ${error.message}`, {
    url: req.url,
    method: req.method,
    ip: req.ip,
    error: error.stack
  });
  
  res.status(500).json({ 
    error: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Catch 404 and forward to error handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  logger.info(`Bot Battle Arena server running on port ${PORT}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  matchStreamingService.cleanup();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  matchStreamingService.cleanup();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});