// backend/db/connection.js
const { Pool } = require('pg');
require('dotenv').config();

// Create a connection pool
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'bot_battle_arena',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
  // Additional pool configuration
  max: 20, // Maximum number of clients in the pool
  min: 5,  // Minimum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
  maxUses: 7500, // Close (and replace) a connection after it has been used 7,500 times (optional)
});

// Log when a client is connected
pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

// Log errors
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Test the connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection error:', err.stack);
  } else {
    console.log('Database connected successfully');
  }
});

// Wrapper functions for common database operations
const db = {
  query: (text, params) => {
    console.log('Executing query:', text);
    return pool.query(text, params);
  },
  
  // Transaction helper
  transaction: async (callback) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // Ping the database to check connectivity
  ping: async () => {
    try {
      await pool.query('SELECT 1');
      return true;
    } catch (err) {
      return false;
    }
  },

  // Get pool information
  getPoolStats: () => {
    return {
      total: pool.totalCount,
      idle: pool.idleCount,
      waiting: pool.waitingCount
    };
  },

  // Graceful shutdown
  async close() {
    console.log('Shutting down database connection pool...');
    await pool.end();
    console.log('Database connection pool closed');
  }
};

module.exports = db;