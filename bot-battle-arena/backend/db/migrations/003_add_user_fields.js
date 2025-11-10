// backend/db/migrations/003_add_user_fields.js
const { Client } = require('pg');

async function runMigration() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'bot_battle_arena'
  });

  try {
    await client.connect();
    
    // Check if last_login column exists, if not add it
    const checkColumnQuery = `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      AND column_name = 'last_login';
    `;
    
    const result = await client.query(checkColumnQuery);
    
    if (result.rowCount === 0) {
      // Add last_login column if it doesn't exist
      await client.query(`
        ALTER TABLE users 
        ADD COLUMN last_login TIMESTAMP;
      `);
      console.log('Added last_login column to users table');
    } else {
      console.log('last_login column already exists');
    }
    
    // Ensure updated_at column has a default value and trigger
    await client.query(`
      -- Ensure updated_at has a default value
      ALTER TABLE users 
      ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;
      
      -- Create or replace the trigger function to update updated_at
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = CURRENT_TIMESTAMP;
          RETURN NEW;
      END;
      $$ language 'plpgsql';
      
      -- Create trigger if it doesn't exist
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.triggers 
          WHERE trigger_name = 'update_users_updated_at' 
          AND event_manipulation = 'UPDATE' 
          AND event_object_table = 'users'
        ) THEN
          CREATE TRIGGER update_users_updated_at 
            BEFORE UPDATE ON users 
            FOR EACH ROW 
            EXECUTE FUNCTION update_updated_at_column();
        END IF;
      END $$;
    `);
    
    console.log('User table migration completed successfully!');
    
  } catch (err) {
    console.error('Migration failed:', err);
    throw err;
  } finally {
    await client.end();
  }
}

// Only run the migration if this file is executed directly
if (require.main === module) {
  runMigration().catch(console.error);
}

module.exports = runMigration;