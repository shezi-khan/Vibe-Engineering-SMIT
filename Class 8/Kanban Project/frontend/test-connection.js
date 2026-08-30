// Test Supabase Connection
const fs = require('fs');
const path = require('path');

// Load environment variables
const envPath = path.join(__dirname, '.env.local');
if (!fs.existsSync(envPath)) {
  console.error('❌ .env.local file not found!');
  console.log('Please create .env.local with your Supabase credentials');
  process.exit(1);
}

const envFile = fs.readFileSync(envPath, 'utf8');
const env = {};

envFile.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    env[match[1]] = match[2];
  }
});

console.log('\n🔍 Checking Supabase Configuration...\n');

// Check required variables
const requiredVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY'
];

let allGood = true;

requiredVars.forEach(varName => {
  const value = env[varName];
  if (!value || value.includes('YOUR_') || value.trim() === '') {
    console.log(`❌ ${varName}: Missing or not configured`);
    allGood = false;
  } else {
    const shortValue = value.length > 50 ? value.substring(0, 50) + '...' : value;
    console.log(`✅ ${varName}: ${shortValue}`);
  }
});

if (allGood) {
  console.log('\n✅ All required variables are configured!\n');
  console.log('Next steps:');
  console.log('1. Run: npm run dev');
  console.log('2. Open: http://localhost:3000');
  console.log('3. Sign up with your email and password\n');
} else {
  console.log('\n❌ Some variables are missing!\n');
  console.log('Please update .env.local with your Supabase credentials:\n');
  console.log('1. Go to: https://supabase.com/dashboard');
  console.log('2. Click your project');
  console.log('3. Go to: Settings > API');
  console.log('4. Copy the Project URL and anon public key');
  console.log('5. Update .env.local\n');
}
