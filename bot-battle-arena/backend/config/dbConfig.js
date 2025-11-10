// backend/config/dbConfig.js
require('dotenv').config();

module.exports = {
  development: {
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'bot_battle_arena_dev',
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
  production: {
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
  test: {
    user: process.env.DB_USER_TEST || process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST_TEST || process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME_TEST || 'bot_battle_test',
    password: process.env.DB_PASSWORD_TEST || process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT_TEST || process.env.DB_PORT || 5432,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
  getCurrentConfig: () => {
    return module.exports[process.env.NODE_ENV || 'development'];
  }
};