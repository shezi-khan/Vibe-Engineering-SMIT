#!/usr/bin/env node

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// Load environment variables
const envPath = path.join(__dirname, '.env.local');
const envFile = fs.readFileSync(envPath, 'utf8');
const env = {};

envFile.split('\n').forEach(line => {
  if (line.trim() && !line.startsWith('#')) {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
});

const dbConfig = {
  host: env.SUPABASE_DB_HOST,
  port: parseInt(env.SUPABASE_DB_PORT),
  user: env.SUPABASE_DB_USER,
  password: env.SUPABASE_DB_PASSWORD,
  database: 'postgres',
  ssl: { rejectUnauthorized: false }
};

async function setupDatabase() {
  const client = new Client(dbConfig);

  try {
    console.log('\n🔗 Connecting to Supabase Database...');
    await client.connect();
    console.log('✅ Connected successfully!\n');

    console.log('📋 Running database migration...\n');
    const migrationPath = path.join(__dirname, 'supabase', 'migration.sql');
    let migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    // Execute the entire migration as one script to maintain proper ordering
    try {
      await client.query(migrationSQL);
      console.log('✅ Database migration completed successfully!\n');

      // Verify tables were created
      const result = await client.query(`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public'
      `);

      const tables = result.rows.map(r => r.table_name);
      console.log('Tables created:');
      ['user_profiles', 'boards', 'board_members', 'columns', 'labels', 'cards', 'card_labels', 'comments', 'activity_logs'].forEach(table => {
        if (tables.includes(table)) {
          console.log(`  ✓ ${table}`);
        }
      });
      console.log();

    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('✅ Tables already exist, skipping migration\n');
      } else {
        throw error;
      }
    }

  } catch (error) {
    console.error('\n❌ Database Setup Failed!');
    console.error('Error:', error.message);

    if (error.message.includes('password authentication failed')) {
      console.error('\n🔑 Database Password Issue:');
      console.error('Your password in .env.local might be incorrect.');
      console.error('Please verify SUPABASE_DB_PASSWORD in your .env.local file.');
      console.error('\nTo find the correct password:');
      console.error('1. Go to Supabase Dashboard');
      console.error('2. Click Settings > Database');
      console.error('3. Reset password or copy existing password');
      console.error('4. Update .env.local with the correct password');
    } else if (error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED')) {
      console.error('\n🌐 Connection Issue:');
      console.error('Cannot reach the database host.');
      console.error('Verify these in .env.local:');
      console.error('- SUPABASE_DB_HOST (should be like: aws-0-us-west-2.pooler.supabase.com)');
      console.error('- SUPABASE_DB_PORT (should be 6543)');
    } else {
      console.error('\n📋 Migration Issue:');
      console.error('There was an issue with the database setup.');
      console.error('This might be normal if tables already exist.');
    }

    // Don't exit with error if it's an "already exists" scenario
    if (!error.message.includes('already exists')) {
      process.exit(1);
    }
  } finally {
    await client.end();
  }
}

setupDatabase();
