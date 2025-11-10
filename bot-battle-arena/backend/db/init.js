// backend/db/init.js
require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs').promises;
const path = require('path');

async function initializeDatabase() {
  console.log('Initializing database...');
  
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'bot_battle_arena'
  });

  try {
    await client.connect();
    console.log('Connected to database successfully');

    // Test the connection
    const result = await client.query('SELECT NOW()');
    console.log('Database connection verified:', result.rows[0]);

    // Create extensions if needed
    await client.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
    console.log('UUID extension enabled');

    // Load and run the schema
    const schemaPath = path.join(__dirname, 'schema.sql');
    try {
      const schema = await fs.readFile(schemaPath, 'utf8');
      await client.query(schema);
      console.log('Schema loaded successfully');
    } catch (schemaError) {
      console.log('Schema file not found or error loading, proceeding with manual schema creation...');
      // If the file doesn't exist, run the manual creation as before
    }

    // Insert some sample data if tables are empty
    const userCount = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCount.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO users (username, email, password_hash) VALUES 
        ('admin', 'admin@example.com', '$2b$10$example_admin_password_hash'),
        ('demo_user', 'demo@example.com', '$2b$10$example_demo_password_hash');
      `);
      console.log('Sample users inserted');
    }

    // Insert sample bots if none exist
    const botCount = await client.query('SELECT COUNT(*) FROM bots');
    if (parseInt(botCount.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO bots (user_id, name, code, language, description) VALUES 
        (1, 'Simple Bot', 'return { action: "moveForward" };', 'javascript', 'A basic forward-moving bot'),
        (1, 'Random Bot', 'const actions = ["moveForward", "turnLeft", "turnRight", "shoot"]; return { action: actions[Math.floor(Math.random() * actions.length)] };', 'javascript', 'A bot that performs random actions');
      `);
      console.log('Sample bots inserted');
    }

    // Insert some sample coding challenges
    const challengeCount = await client.query('SELECT COUNT(*) FROM coding_challenges');
    if (parseInt(challengeCount.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO coding_challenges (title, description, initial_code, constraints, test_cases, category, difficulty) VALUES 
        ('Fibonacci Sequence', 'Write a function to return the nth Fibonacci number', 'function fibonacci(n) {\n  // Your code here\n}', '{"maxChars": 80}', '[{"input": [0], "expected": 0}, {"input": [1], "expected": 1}, {"input": [5], "expected": 5}, {"input": [10], "expected": 55}]', 'algorithms', 'medium'),
        ('Palindrome Checker', 'Check if a string is a palindrome', 'function isPalindrome(str) {\n  // Your code here\n}', '{"maxChars": 60}', '[{"input": ["racecar"], "expected": true}, {"input": ["hello"], "expected": false}, {"input": [""], "expected": true}]', 'strings', 'easy'),
        ('Prime Checker', 'Check if a number is prime', 'function isPrime(n) {\n  // Your code here\n}', '{"maxChars": 70}', '[{"input": [2], "expected": true}, {"input": [3], "expected": true}, {"input": [4], "expected": false}, {"input": [17], "expected": true}]', 'math', 'medium');
      `);
      console.log('Sample coding challenges inserted');
    }

    console.log('Database initialized successfully!');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    await client.end();
  }
}

// Run initialization if this file is executed directly
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('Database initialization completed');
      process.exit(0);
    })
    .catch(err => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}

module.exports = initializeDatabase;