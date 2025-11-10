// backend/config/production.js
module.exports = {
  // Production-specific configuration
  port: process.env.PORT || 5000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    name: process.env.DB_NAME || 'bot_battle_arena_prod',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    poolSize: process.env.DB_POOL_SIZE || 20,
    ssl: process.env.DB_SSL === 'true' || false
  },
  botExecution: {
    timeout: parseInt(process.env.BOT_EXECUTION_TIMEOUT) || 1000, // 1 second timeout
    maxChars: parseInt(process.env.BOT_MAX_CHARS) || 2000, // Maximum characters for bot code
    sandbox: {
      memoryLimit: process.env.BOT_MEMORY_LIMIT || '64MB',
      cpuLimit: process.env.BOT_CPU_LIMIT || '100%',  // Percentage of CPU
      maxOps: parseInt(process.env.BOT_MAX_OPS) || 100000 // Maximum operations
    }
  },
  gameSettings: {
    tickRate: parseInt(process.env.GAME_TICK_RATE) || 60, // FPS for game updates
    maxPlayers: parseInt(process.env.GAME_MAX_PLAYERS) || 100,
    sessionTimeout: parseInt(process.env.GAME_SESSION_TIMEOUT) || 3600000 // 1 hour in ms
  },
  cache: {
    enabled: process.env.CACHE_ENABLED === 'true' || true,
    ttl: parseInt(process.env.CACHE_TTL) || 600, // 10 minutes default
    maxItems: parseInt(process.env.CACHE_MAX_ITEMS) || 1000
  },
  api: {
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: process.env.API_RATE_LIMIT || 100 // Limit each IP to 100 requests per windowMs
    },
    bodyParser: {
      limit: process.env.BODY_PARSER_LIMIT || '10mb'
    }
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    maxFileSize: '20m',
    maxFiles: '14d',
    format: process.env.LOG_FORMAT || 'combined'
  },
  security: {
    cors: {
      origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'https://bot-battle-arena.com'],
      credentials: true
    },
    helmet: {
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          imgSrc: ["'self'", "data:", "https:"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"]
        }
      }
    }
  }
};