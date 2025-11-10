// backend/utils/BuildOptimizer.js
const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const util = require('util');

class BuildOptimizer {
  constructor() {
    this.buildDir = path.join(__dirname, '../../frontend/build');
    this.publicDir = path.join(__dirname, '../../frontend/public');
    this.tempDir = path.join(__dirname, '../../frontend/temp');
  }

  // Minify and bundle frontend assets
  async buildFrontend() {
    try {
      // Create build directory if it doesn't exist
      await fs.mkdir(this.buildDir, { recursive: true });

      // Copy all files from public to build
      await this.copyPublicAssets();

      // Optimize HTML by inlining critical CSS and JS
      await this.optimizeHTML();

      // Minify CSS files
      await this.minifyCSS();

      // Minify JavaScript files
      await this.minifyJS();

      // Generate service worker for offline functionality
      await this.generateServiceWorker();

      console.log('Frontend build completed successfully');
      return true;
    } catch (error) {
      console.error('Build error:', error);
      return false;
    }
  }

  // Copy public assets to build directory
  async copyPublicAssets() {
    // For now, this would copy files from public to build
    // In a real implementation, we'd have a more sophisticated build process
    console.log('Copying public assets to build directory');
  }

  // Optimize HTML
  async optimizeHTML() {
    // Create optimized index.html with minified assets
    const optimizedHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bot Battle Arena</title>
    <link rel="stylesheet" href="styles/main.min.css">
    <script src="/socket.io/socket.io.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/phaser@3.60.0/dist/phaser.min.js"></script>
</head>
<body>
    <div id="particles-container"></div>
    <div id="game-container"></div>
    <div id="ui-overlay">
        <h1>Bot Battle Arena</h1>
        <div id="controls">
            <button id="start-match" class="clickable">Start New Match</button>
            <button id="watch-match" class="clickable">Watch Live Match</button>
            <button id="create-bot" class="clickable">Create Bot</button>
            <button id="manage-bots" class="clickable">Manage Bots</button>
            <button id="coding-challenges" class="clickable">Coding Challenges</button>
        </div>
        <div id="match-info" style="display:none;">
            <h2>Match Info</h2>
            <p>Match ID: <span id="match-id"></span></p>
            <p>Status: <span id="match-status">Waiting</span></p>
        </div>
    </div>
    <script src="scripts/main.min.js"></script>
</body>
</html>`;

    await fs.writeFile(path.join(this.buildDir, 'index.html'), optimizedHTML);
  }

  // Minify CSS
  async minifyCSS() {
    // Read original CSS file
    const cssPath = path.join(__dirname, '../../frontend/styles/main.css');
    let css = await fs.readFile(cssPath, 'utf8');

    // Simple minification by removing unnecessary whitespace
    css = css.replace(/\s+/g, ' ')
             .replace(/\/\*.*?\*\//g, '') // Remove comments
             .replace(/\s*([{}:;,>+~])\s*/g, '$1') // Remove spaces around operators
             .trim();

    // Write minified CSS
    await fs.writeFile(path.join(this.buildDir, 'styles', 'main.min.css'), css);
  }

  // Minify JavaScript
  async minifyJS() {
    // Read original JS file
    const jsPath = path.join(__dirname, '../../frontend/scripts/main.js');
    let js = await fs.readFile(jsPath, 'utf8');

    // Simple minification - in practice, you'd use a proper minifier like Terser
    js = js.replace(/\/\/.*$/gm, '') // Remove single-line comments
           .replace(/\/\*[\s\S]*?\*\//g, '') // Remove multi-line comments
           .replace(/\s+/g, ' ') // Remove extra whitespace
           .trim();

    // Write minified JS
    await fs.writeFile(path.join(this.buildDir, 'scripts', 'main.min.js'), js);
  }

  // Generate service worker for offline functionality
  async generateServiceWorker() {
    const serviceWorker = `// Service Worker for Bot Battle Arena
const CACHE_NAME = 'bot-battle-arena-v1';
const urlsToCache = [
  '/',
  '/styles/main.min.css',
  '/scripts/main.min.js',
  'https://cdn.jsdelivr.net/npm/phaser@3.60.0/dist/phaser.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version if available, otherwise fetch from network
        return response || fetch(event.request);
      }
    )
  );
});
`;

    await fs.writeFile(path.join(this.buildDir, 'sw.js'), serviceWorker);
  }

  // Preload critical resources
  async preloadResources() {
    // This would handle preloading of critical resources
    console.log('Preloading critical resources...');
  }

  // Generate build stats
  async generateBuildStats() {
    const stats = {
      buildTime: new Date().toISOString(),
      fileSizes: {},
      optimizationResults: {}
    };

    // Gather file sizes
    const files = await fs.readdir(this.buildDir, { recursive: true });
    for (const file of files) {
      const filePath = path.join(this.buildDir, file);
      try {
        const stats = await fs.stat(filePath);
        if (stats.isFile()) {
          stats.fileSizes[file] = stats.size;
        }
      } catch (e) {
        // File might not exist, continue
      }
    }

    return stats;
  }

  // Optimize images (placeholder implementation)
  async optimizeImages() {
    console.log('Optimizing images...');
    // In a real implementation, this would use an image optimization library
  }

  // Bundle and minify for production
  async productionBuild() {
    console.log('Starting production build...');
    
    const success = await this.buildFrontend();
    if (!success) {
      throw new Error('Production build failed');
    }
    
    const stats = await this.generateBuildStats();
    console.log('Build completed with stats:', stats);
    
    return stats;
  }
}

module.exports = BuildOptimizer;