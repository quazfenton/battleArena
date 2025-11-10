#!/usr/bin/env node

/**
 * Installation Verification Script
 * Checks if all files and dependencies are properly set up
 */

const fs = require('fs');
const path = require('path');

console.log('🕹️  Verifying Local LAN Arcade Installation...\n');

let hasErrors = false;

// Required files
const requiredFiles = [
  'server.js',
  'config.js',
  'package.json',
  'Dockerfile',
  'docker-compose.yml',
  'README.md',
  'QUICKSTART.md',
  'SETUP.md',
  'GAMES.md',
  'public/index.html',
  'public/css/style.css',
  'public/js/main.js',
  'public/js/games/SpaceInvaders.js',
  'public/js/games/Pong.js',
  'public/js/games/Snake.js',
  'public/js/games/Breakout.js',
  'src/server/GameManager.js',
  'src/server/LeaderboardManager.js'
];

console.log('📁 Checking required files...');
requiredFiles.forEach(file => {
  const exists = fs.existsSync(path.join(__dirname, file));
  if (exists) {
    console.log(`  ✅ ${file}`);
  } else {
    console.log(`  ❌ ${file} - MISSING!`);
    hasErrors = true;
  }
});

// Check package.json
console.log('\n📦 Checking package.json...');
try {
  const packageJson = require('./package.json');
  
  if (packageJson.name === 'local-lan-arcade') {
    console.log('  ✅ Package name correct');
  }
  
  const requiredDeps = ['express', 'socket.io', 'uuid', 'compression', 'helmet'];
  requiredDeps.forEach(dep => {
    if (packageJson.dependencies[dep]) {
      console.log(`  ✅ ${dep} dependency present`);
    } else {
      console.log(`  ❌ ${dep} dependency missing!`);
      hasErrors = true;
    }
  });
} catch (error) {
  console.log('  ❌ Cannot read package.json!');
  hasErrors = true;
}

// Check node_modules
console.log('\n📚 Checking dependencies installation...');
if (fs.existsSync(path.join(__dirname, 'node_modules'))) {
  console.log('  ✅ node_modules directory exists');
  
  const criticalModules = ['express', 'socket.io', 'uuid'];
  criticalModules.forEach(mod => {
    if (fs.existsSync(path.join(__dirname, 'node_modules', mod))) {
      console.log(`  ✅ ${mod} installed`);
    } else {
      console.log(`  ⚠️  ${mod} not found - run npm install`);
    }
  });
} else {
  console.log('  ⚠️  node_modules not found - run npm install');
}

// Check game classes
console.log('\n🎮 Checking game implementations...');
const games = ['SpaceInvaders', 'Pong', 'Snake', 'Breakout'];
games.forEach(game => {
  const gamePath = path.join(__dirname, 'public/js/games', `${game}.js`);
  if (fs.existsSync(gamePath)) {
    const content = fs.readFileSync(gamePath, 'utf8');
    if (content.includes(`class ${game}Game`) || content.includes(`class ${game}Scene`)) {
      console.log(`  ✅ ${game} game properly implemented`);
    } else {
      console.log(`  ⚠️  ${game} game structure may be incomplete`);
    }
  }
});

// Check server files
console.log('\n🖥️  Checking server components...');
const serverFiles = [
  { file: 'src/server/GameManager.js', contains: 'class GameManager' },
  { file: 'src/server/LeaderboardManager.js', contains: 'class LeaderboardManager' },
  { file: 'server.js', contains: 'express' }
];

serverFiles.forEach(({ file, contains }) => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.includes(contains)) {
      console.log(`  ✅ ${file} - valid`);
    } else {
      console.log(`  ⚠️  ${file} - may be incomplete`);
    }
  }
});

// Check documentation
console.log('\n📖 Checking documentation...');
const docs = ['README.md', 'QUICKSTART.md', 'SETUP.md', 'GAMES.md', 'CONTRIBUTING.md'];
let docCount = 0;
docs.forEach(doc => {
  if (fs.existsSync(path.join(__dirname, doc))) {
    docCount++;
  }
});
console.log(`  ✅ ${docCount}/${docs.length} documentation files present`);

// Final summary
console.log('\n' + '='.repeat(50));
if (hasErrors) {
  console.log('❌ Installation has errors - please fix the issues above');
  console.log('='.repeat(50));
  process.exit(1);
} else {
  console.log('✅ Installation verified successfully!');
  console.log('='.repeat(50));
  console.log('\n🚀 Ready to start:');
  console.log('   npm start          - Start the server');
  console.log('   npm run dev        - Start with auto-reload');
  console.log('   docker-compose up  - Start with Docker');
  console.log('\n🌐 Then visit: http://localhost:3000');
  console.log('\n📚 Read QUICKSTART.md for next steps\n');
  process.exit(0);
}
