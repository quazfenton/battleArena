// Configuration for Bot Battle Arena
module.exports = {
  port: process.env.PORT || 5000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    name: process.env.DB_NAME || 'bot_battle_arena',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  },
  botExecution: {
    timeout: process.env.BOT_TIMEOUT || 100, // ms
    memoryLimit: process.env.BOT_MEMORY_LIMIT || 64 * 1024 * 1024, // 64MB
    maxOps: process.env.BOT_MAX_OPS || 10000,
  },
  game: {
    tickRate: process.env.GAME_TICK_RATE || 60, // ticks per second
    arenaSize: {
      width: 800,
      height: 600
    }
  }
};