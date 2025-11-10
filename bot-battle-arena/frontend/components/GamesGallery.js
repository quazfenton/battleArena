// frontend/views/GamesGallery.js
class GamesGallery {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentView = 'grid';
    this.currentFilters = {
      category: '',
      difficulty: '',
      mode: '',
      search: ''
    };
    this.gamesList = [];
    
    this.init();
  }

  // Initialize the games gallery
  async init() {
    this.container.innerHTML = this.createGalleryMarkup();
    
    this.bindEvents();
    await this.loadGames();
  }

  // Create the HTML markup for the gallery
  createGalleryMarkup() {
    return `
      <div id="games-gallery" class="games-gallery">
        <div class="gallery-header">
          <h2>Game Gallery</h2>
          <div class="gallery-controls">
            <div class="filter-controls">
              <div class="filter-group">
                <label for="category-filter">Category:</label>
                <select id="category-filter">
                  <option value="">All Categories</option>
                  <option value="strategy">Strategy</option>
                  <option value="puzzle">Puzzle</option>
                  <option value="action">Action</option>
                  <option value="programming">Programming</option>
                  <option value="simulation">Simulation</option>
                </select>
              </div>
              <div class="filter-group">
                <label for="difficulty-filter">Difficulty:</label>
                <select id="difficulty-filter">
                  <option value="">All Levels</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div class="filter-group">
                <label for="mode-filter">Mode:</label>
                <select id="mode-filter">
                  <option value="">All Modes</option>
                  <option value="single">Single Player</option>
                  <option value="multi">Multiplayer</option>
                  <option value="competitive">Competitive</option>
                  <option value="casual">Casual</option>
                </select>
              </div>
            </div>
            <div class="search-and-layout">
              <input type="text" id="game-search" placeholder="Search games...">
              <div class="view-toggle">
                <button id="grid-view" class="view-btn active">Grid</button>
                <button id="list-view" class="view-btn">List</button>
              </div>
            </div>
          </div>
        </div>
        
        <div id="games-container" class="games-container grid-view">
          <div id="games-content" class="games-content">
            <div class="loading-indicator">Loading games...</div>
          </div>
        </div>
        
        <div id="game-detail-modal" class="modal" style="display:none;">
          <div class="modal-content">
            <div class="modal-header">
              <h3 id="detail-title"></h3>
              <span id="close-detail" class="close">&times;</span>
            </div>
            <div class="modal-body">
              <div id="detail-content">
                <div id="detail-preview" class="game-preview-large"></div>
                <div id="detail-info">
                  <p id="detail-description"></p>
                  <div id="detail-stats" class="game-stats"></div>
                  <div id="detail-api" class="api-section">
                    <h4>Available Functions:</h4>
                    <ul id="api-functions"></ul>
                  </div>
                  <div id="detail-constraints" class="constraints-section">
                    <h4>Constraints:</h4>
                    <div id="constraint-details"></div>
                  </div>
                </div>
              </div>
              <div class="modal-actions">
                <button id="play-game-btn" class="action-btn primary">Play Game</button>
                <button id="bot-play-btn" class="action-btn secondary">Program Bot</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Bind event listeners
  bindEvents() {
    // Filter events
    document.getElementById('category-filter').addEventListener('change', (e) => {
      this.currentFilters.category = e.target.value;
      this.renderFilteredGames();
    });
    
    document.getElementById('difficulty-filter').addEventListener('change', (e) => {
      this.currentFilters.difficulty = e.target.value;
      this.renderFilteredGames();
    });
    
    document.getElementById('mode-filter').addEventListener('change', (e) => {
      this.currentFilters.mode = e.target.value;
      this.renderFilteredGames();
    });
    
    document.getElementById('game-search').addEventListener('input', (e) => {
      this.currentFilters.search = e.target.value.toLowerCase();
      this.renderFilteredGames();
    });
    
    // View toggle events
    document.getElementById('grid-view').addEventListener('click', () => {
      this.switchView('grid');
    });
    
    document.getElementById('list-view').addEventListener('click', () => {
      this.switchView('list');
    });
    
    // Modal close event
    document.getElementById('close-detail').addEventListener('click', () => {
      document.getElementById('game-detail-modal').style.display = 'none';
    });
    
    // Click outside modal to close
    window.addEventListener('click', (e) => {
      const modal = document.getElementById('game-detail-modal');
      if (e.target === modal) {
        modal.style.display = 'none';
      }
    });
  }

  // Load games from API
  async loadGames() {
    try {
      const response = await fetch('/api/games');
      if (response.ok) {
        this.gamesList = await response.json();
        this.renderGames();
      } else {
        console.error('Failed to load games');
        this.renderGames([]);
      }
    } catch (error) {
      console.error('Error loading games:', error);
      this.renderGames([]);
    }
  }

  // Render games to the container
  renderGames(games = null) {
    const gameList = games || this.gamesList;
    const contentDiv = document.getElementById('games-content');
    
    if (gameList.length === 0) {
      contentDiv.innerHTML = '<div class="empty-message">No games found. Try adjusting your filters.</div>';
      return;
    }
    
    const gamesHTML = gameList.map(game => this.createGameCard(game)).join('');
    contentDiv.innerHTML = gamesHTML;
    
    // Add event listeners to the game cards
    gameList.forEach(game => {
      const card = document.querySelector(`[data-game-id="${game.id}"]`);
      if (card) {
        card.addEventListener('click', () => this.showGameDetail(game));
      }
    });
  }

  // Create a game card HTML
  createGameCard(game) {
    const categoryClass = game.category.replace(/\s+/g, '-').toLowerCase();
    const difficultyClass = game.difficulty.toLowerCase();
    
    return `
      <div class="game-card" data-game-id="${game.id}" data-category="${game.category}" data-difficulty="${game.difficulty}" data-mode="${game.minPlayers === 1 ? 'single' : 'multi'}">
        <div class="game-icon">${this.getGameIcon(game.category)}</div>
        <div class="game-content">
          <div class="game-header">
            <h3>${game.title}</h3>
            <div class="game-tags">
              <span class="tag ${categoryClass}">${game.category}</span>
              <span class="tag ${difficultyClass}">${game.difficulty}</span>
              <span class="tag players">${game.minPlayers}-${game.maxPlayers} Players</span>
            </div>
          </div>
          <p class="game-description">${game.description}</p>
          <div class="game-stats">
            <div class="stat">
              <span class="stat-label">Avg. Duration:</span>
              <span class="stat-value">${game.duration || 'N/A'}</span>
            </div>
            <div class="stat">
              <span class="stat-label">Created:</span>
              <span class="stat-value">${this.formatDate(game.created_at || new Date())}</span>
            </div>
          </div>
          <div class="game-performance">
            ${this.renderPerformanceIndicator(game.average_completion_rate)}
          </div>
        </div>
        <div class="game-actions">
          <button class="play-btn primary" onclick="gamesGallery.playGame('${game.id}')">Play</button>
          <button class="bot-btn secondary" onclick="gamesGallery.programBot('${game.id}')">Program Bot</button>
        </div>
      </div>
    `;
  }

  // Render performance indicator (stars)
  renderPerformanceIndicator(rate) {
    if (!rate) rate = 0.8; // Default to 80%
    
    const stars = Math.round(rate * 5); // Convert to star rating out of 5
    const fullStars = '★'.repeat(stars);
    const emptyStars = '☆'.repeat(5 - stars);
    
    return `
      <div class="performance-rating">
        <div class="stars">${fullStars}${emptyStars}</div>
        <div class="completion-rate">${Math.round(rate * 100)}%</div>
      </div>
    `;
  }

  // Get appropriate icon for game category
  getGameIcon(category) {
    const icons = {
      'strategy': '♔',
      'puzzle': '🧩',
      'action': '⚡',
      'programming': '💻',
      'simulation': '📊',
      'maze': '🗺️',
      'sokoban': '📦',
      'chess': '♟️',
      '2048': '🔢',
      'minesweeper': '🚩',
      'sudoku': '🔢',
      'trading': '📈'
    };
    
    return icons[category.toLowerCase()] || '🎮';
  }

  // Format date for display
  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  // Show game detail modal
  showGameDetail(game) {
    const modal = document.getElementById('game-detail-modal');
    document.getElementById('detail-title').textContent = game.title;
    document.getElementById('detail-description').textContent = game.description;
    
    // Set preview content
    const previewDiv = document.getElementById('detail-preview');
    previewDiv.innerHTML = `
      <div class="preview-header">
        <div class="preview-icon">${this.getGameIcon(game.category)}</div>
        <div class="preview-stats">
          <div class="stat"><strong>Players:</strong> ${game.minPlayers}-${game.maxPlayers}</div>
          <div class="stat"><strong>Difficulty:</strong> ${game.difficulty}</div>
          <div class="stat"><strong>Duration:</strong> ${game.duration || 'Varies'}</div>
        </div>
      </div>
      <div class="preview-api">
        <h4>Programming Interface:</h4>
        <div class="api-list">
          ${(game.apiFunctions || []).slice(0, 5).map(func => `<div class="api-item">${func}</div>`).join('')}
          ${game.apiFunctions && game.apiFunctions.length > 5 ? `<div class="api-item">+${game.apiFunctions.length - 5} more...</div>` : ''}
        </div>
      </div>
    `;
    
    // Set stats
    const statsDiv = document.getElementById('detail-stats');
    statsDiv.innerHTML = `
      <div class="stat-row">
        <div class="stat"><strong>Category:</strong> ${game.category}</div>
        <div class="stat"><strong>Players:</strong> ${game.minPlayers}-${game.maxPlayers}</div>
      </div>
      <div class="stat-row">
        <div class="stat"><strong>Difficulty:</strong> ${game.difficulty}</div>
        <div class="stat"><strong>Duration:</strong> ${game.duration || 'Varies'}</div>
      </div>
    `;
    
    // Set API functions
    const apiList = document.getElementById('api-functions');
    if (game.apiFunctions) {
      apiList.innerHTML = game.apiFunctions.map(func => `<li>${func}</li>`).join('');
    } else {
      apiList.innerHTML = '<li>No specific API functions for this game type</li>';
    }
    
    // Set constraints
    const constraintsDiv = document.getElementById('constraint-details');
    if (game.constraints) {
      constraintsDiv.innerHTML = `
        <div class="constraint"><strong>Max Char Limit:</strong> ${game.constraints.maxChars || 'N/A'}</div>
        <div class="constraint"><strong>Allowed Functions:</strong> ${game.constraints.allowedFunctions ? game.constraints.allowedFunctions.join(', ') : 'All'}</div>
        <div class="constraint"><strong>Time Limit:</strong> ${game.constraints.maxTime || 'N/A'} seconds</div>
      `;
    } else {
      constraintsDiv.innerHTML = '<div class="constraint">No specific constraints</div>';
    }
    
    // Set action button handlers
    document.getElementById('play-game-btn').onclick = () => this.playGame(game.id);
    document.getElementById('bot-play-btn').onclick = () => this.programBot(game.id);
    
    modal.style.display = 'block';
  }

  // Play game directly
  playGame(gameId) {
    // In a real implementation, this would start the game
    console.log(`Playing game: ${gameId}`);
    // For now, just close modal and potentially redirect to game page
    document.getElementById('game-detail-modal').style.display = 'none';
    
    // Could also open a new game interface
    if (window.location.pathname !== `/games/${gameId}`) {
      window.location.hash = `#play/${gameId}`;
    }
  }

  // Program bot for the game
  programBot(gameId) {
    // Open bot programming interface for this specific game
    console.log(`Programming bot for game: ${gameId}`);
    document.getElementById('game-detail-modal').style.display = 'none';
    
    // Could redirect to bot creation page with game context
    window.location.hash = `#program/${gameId}`;
  }

  // Render filtered games based on current filters
  renderFilteredGames() {
    let filteredGames = this.gamesList;
    
    if (this.currentFilters.category) {
      filteredGames = filteredGames.filter(game => 
        game.category.toLowerCase().includes(this.currentFilters.category.toLowerCase())
      );
    }
    
    if (this.currentFilters.difficulty) {
      filteredGames = filteredGames.filter(game => 
        game.difficulty.toLowerCase().includes(this.currentFilters.difficulty.toLowerCase())
      );
    }
    
    if (this.currentFilters.mode) {
      filteredGames = filteredGames.filter(game => {
        if (this.currentFilters.mode === 'single') {
          return game.minPlayers === 1;
        } else if (this.currentFilters.mode === 'multi') {
          return game.minPlayers > 1;
        } else if (this.currentFilters.mode === 'competitive') {
          return game.gameMode === 'competitive' || game.category === 'strategy';
        } else if (this.currentFilters.mode === 'casual') {
          return game.gameMode === 'casual' || game.category === 'puzzle';
        }
        return true;
      });
    }
    
    if (this.currentFilters.search) {
      filteredGames = filteredGames.filter(game => 
        game.title.toLowerCase().includes(this.currentFilters.search) ||
        game.description.toLowerCase().includes(this.currentFilters.search)
      );
    }
    
    this.renderGames(filteredGames);
  }

  // Switch between grid and list views
  switchView(viewType) {
    this.currentView = viewType;
    
    const container = document.getElementById('games-container');
    container.className = 'games-container ' + viewType + '-view';
    
    // Update active button
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    
    document.getElementById(viewType + '-view').classList.add('active');
  }
}

// Initialize the games gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('games-gallery-container')) {
    window.gamesGallery = new GamesGallery('games-gallery-container');
  }
});