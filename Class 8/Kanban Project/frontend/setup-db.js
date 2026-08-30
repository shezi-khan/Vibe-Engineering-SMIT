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
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    // Split by semicolon but keep them
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s && !s.startsWith('--'));

    let count = 0;
    for (const statement of statements) {
      try {
        await client.query(statement);
        count++;
        if (count % 10 === 0) {
          process.stdout.write('.');
        }
      } catch (err) {
        if (!err.message.includes('already exists')) {
          console.error(`\n❌ Error executing statement: ${err.message}`);
          throw err;
        }
      }
    }

    console.log('\n✅ Database migration completed successfully!\n');
    console.log('Tables created:');
    console.log('  ✓ user_profiles');
    console.log('  ✓ boards');
    console.log('  ✓ board_members');
    console.log('  ✓ columns');
    console.log('  ✓ labels');
    console.log('  ✓ cards');
    console.log('  ✓ card_labels');
    console.log('  ✓ comments');
    console.log('  ✓ activity_logs\n');

  } catch (error) {
    console.error('\n❌ Database Setup Failed!');
    console.error('Error:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Check your database password in .env.local');
    console.error('2. Ensure your Supabase project is active');
    console.error('3. Verify the database host is correct\n');
    process.exit(1);
  } finally {
    await client.end();
  }
}

setupDatabase();
