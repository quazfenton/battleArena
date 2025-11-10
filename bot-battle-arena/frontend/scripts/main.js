// frontend/scripts/main.js
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Socket.IO client
    const socket = io();
    
    // DOM elements
    const startMatchBtn = document.getElementById('start-match');
    const watchMatchBtn = document.getElementById('watch-match');
    const createBotBtn = document.getElementById('create-bot');
    const matchInfoDiv = document.getElementById('match-info');
    const matchIdSpan = document.getElementById('match-id');
    const matchStatusSpan = document.getElementById('match-status');
    
    // Current match state
    let currentMatchId = null;
    let game = null;
    
    // Initialize the game
    function initGame() {
        const config = {
            type: Phaser.AUTO,
            parent: 'game-container',
            width: window.innerWidth,
            height: window.innerHeight,
            backgroundColor: '#0a0a0a',
            scene: {
                preload: preload,
                create: create,
                update: update
            },
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 0 },
                    debug: false
                }
            }
        };
        
        game = new Phaser.Game(config);
    }
    
    // Phaser preload function
    function preload() {
        // Load bot sprites
        this.load.image('bot', 'assets/bot.png'); // Placeholder, will use generated texture
        this.load.image('projectile', 'assets/projectile.png'); // Placeholder
        this.load.image('obstacle', 'assets/obstacle.png'); // Placeholder
        
        // If assets don't exist, create them programmatically
        this.load.once('complete', () => {
            createPlaceholderAssets.call(this);
        });
    }
    
    function createPlaceholderAssets() {
        // Create a simple bot sprite programmatically if not loaded
        this.textures.generate('bot', { 
            data: [
                '....1111....',
                '..11111111..',
                '.1111111111.',
                '110011110011',
                '110011110011',
                '111111111111',
                '111100001111',
                '11000..00011',
                '110.0..0.011',
                '110.0..0.011',
                '.11......11.',
                '..11....11..'
            ],
            pixelWidth: 4,
            pixelHeight: 4
        });
        
        this.textures.generate('projectile', { 
            data: ['11', '11'],
            pixelWidth: 4,
            pixelHeight: 4
        });
        
        this.textures.generate('obstacle', { 
            data: [
                '11111111',
                '10000001',
                '10111101',
                '101..101',
                '101..101',
                '10111101',
                '10000001',
                '11111111'
            ],
            pixelWidth: 4,
            pixelHeight: 4
        });
    }
    
    // Phaser create function
    function create() {
        // Store reference to scene for later use
        this.bots = this.physics.add.group();
        this.projectiles = this.physics.add.group();
        this.obstacles = this.physics.add.group();
        
        // Create visual effects
        this.createVisualEffects();
        
        // Create a simple background grid
        this.createGrid();
        
        // Listen for socket events
        setupSocketListeners.call(this);
    }
    
    function createVisualEffects() {
        // Create particle emitters for visual effects
        this.particleEmitters = {
            explosion: this.add.particles('bot').createEmitter({
                speed: { min: 50, max: 100 },
                angle: { min: 0, max: 360 },
                scale: { start: 0.5, end: 0 },
                blendMode: 'ADD',
                lifespan: 500,
                quantity: 10,
                active: false,
                on: false
            }),
            powerup: this.add.particles('projectile').createEmitter({
                speed: { min: 20, max: 40 },
                angle: { min: 0, max: 360 },
                scale: { start: 0.3, end: 0 },
                lifespan: 800,
                quantity: 5,
                active: false,
                on: false
            })
        };
        
        // Create a glow effect for active bots
        this.createBotGlowEffect();
    }
    
    function createBotGlowEffect() {
        // Create a glowing effect that follows active bots
        this.botGlow = this.add.graphics();
        this.botGlow.setScrollFactor(0);
    }
    
    function createGrid() {
        // Create a grid background for the arena
        const graphics = this.add.graphics();
        graphics.lineStyle(1, 0x333333, 0.2);
        
        // Vertical lines
        for (let x = 0; x <= this.scale.width; x += 50) {
            graphics.lineBetween(x, 0, x, this.scale.height);
        }
        
        // Horizontal lines
        for (let y = 0; y <= this.scale.height; y += 50) {
            graphics.lineBetween(0, y, this.scale.width, y);
        }
        
        graphics.setScrollFactor(0);
    }
    
    function setupSocketListeners() {
        socket.on('game_state_update', (gameState) => {
            updateGameState.call(this, gameState);
        });
        
        socket.on('match_ended', (data) => {
            // Show celebration effect for winner
            const winnerBot = this.bots.children.entries.find(b => b.botId === data.winner);
            if (winnerBot) {
                createWinCelebration.call(this, winnerBot.x, winnerBot.y);
            }
            
            matchStatusSpan.textContent = 'ENDED - Winner: ' + data.winner;
            console.log('Match ended. Winner:', data.winner);
        });
    }
    
    function updateGameState(gameState) {
        // Update bots
        gameState.bots.forEach(botState => {
            let botSprite = this.bots.children.entries.find(b => b.botId === botState.id);
            
            if (!botSprite) {
                // Create new bot sprite
                botSprite = this.physics.add.sprite(botState.x, botState.y, 'bot');
                botSprite.botId = botState.id;
                botSprite.setName(botState.name);
                this.bots.add(botSprite);
                
                // Add health bar
                const healthBar = this.add.rectangle(botState.x, botState.y - 20, 40, 5, 0x00ff00);
                healthBar.setOrigin(0, 0.5);
                healthBar.botId = botState.id;
                this.add.existing(healthBar);
                
                // Add name label
                const nameLabel = this.add.text(botState.x, botState.y - 35, botState.name, {
                    fontSize: '12px',
                    fill: '#ffffff',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    padding: { x: 4, y: 2 }
                });
                nameLabel.setOrigin(0.5);
                nameLabel.botId = botState.id;
                this.add.existing(nameLabel);
                
                // Add score label
                const scoreLabel = this.add.text(botState.x, botState.y - 50, `Score: ${botState.score}`, {
                    fontSize: '10px',
                    fill: '#ffff00',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    padding: { x: 4, y: 2 }
                });
                scoreLabel.setOrigin(0.5);
                scoreLabel.botId = botState.id;
                this.add.existing(scoreLabel);
            }
            
            // Update bot position and rotation
            botSprite.setPosition(botState.x, botState.y);
            botSprite.setRotation(Phaser.Math.DegToRad(botState.orientation));
            
            // Update health bar
            const healthBar = this.children.list.find(child => 
                child.botId === botState.id && child.type === 'Graphics' && child.width
            );
            if (healthBar) {
                healthBar.x = botState.x - 20;
                healthBar.y = botState.y - 20;
                healthBar.fillStyle(botState.health > 50 ? 0x00ff00 : (botState.health > 25 ? 0xffff00 : 0xff0000));
                healthBar.displayWidth = (botState.health / 100) * 40; // Scale based on health
            }
            
            // Update name label
            const nameLabel = this.children.list.find(child => 
                child.botId === botState.id && child.type === 'Text' && child.text === botState.name
            );
            if (nameLabel) {
                nameLabel.x = botState.x;
                nameLabel.y = botState.y - 35;
            }
            
            // Update score label
            const scoreLabel = this.children.list.find(child => 
                child.botId === botState.id && child.type === 'Text' && child.text.includes('Score')
            );
            if (scoreLabel) {
                scoreLabel.x = botState.x;
                scoreLabel.y = botState.y - 50;
                scoreLabel.text = `Score: ${botState.score}`;
            }
        });
        
        // Remove bots that are no longer in the game state
        this.bots.children.entries.forEach(botSprite => {
            const existsInState = gameState.bots.some(bot => bot.id === botSprite.botId);
            if (!existsInState) {
                // Create explosion effect when bot is removed
                createExplosionEffect.call(this, botSprite.x, botSprite.y);
                botSprite.destroy();
                
                // Remove associated labels and health bars
                const elementsToRemove = this.children.list.filter(child => 
                    child.botId === botSprite.botId
                );
                elementsToRemove.forEach(element => element.destroy());
            }
        });
        
        // Update match status display
        if (currentMatchId) {
            document.getElementById('match-display').style.display = 'block';
            document.getElementById('match-display').innerHTML = `
                <h3>Match: ${currentMatchId}</h3>
                <div class="bot-info">Ticks: ${gameState.tick}</div>
                ${gameState.bots.map(bot => 
                    `<div class="bot-info">${bot.name}: HP ${bot.health} | Score ${bot.score}</div>`
                ).join('')}
            `;
        }
        
        // Add dynamic visual feedback for game events
        this.updateVisualFeedback(gameState);
    }
    
    function createExplosionEffect(x, y) {
        // Create an explosion effect at the specified coordinates
        if (this.particleEmitters.explosion) {
            this.particleEmitters.explosion.setPosition(x, y);
            this.particleEmitters.explosion.explode(15, x, y);
        }
    }
    
    function createWinCelebration(x, y) {
        // Create a special celebration effect for the winning bot
        const particles = this.add.particles('bot');
        const emitter = particles.createEmitter({
            x: x,
            y: y,
            speed: { min: 100, max: 200 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.8, end: 0 },
            blendMode: 'ADD',
            lifespan: 1000,
            quantity: 30,
            tint: 0xffff00, // Yellow for celebration
            gravityY: 200
        });
        
        // Add victory text
        const victoryText = this.add.text(x, y - 100, "VICTORY!", {
            fontSize: '32px',
            fill: '#ffff00',
            stroke: '#000',
            strokeThickness: 4,
            fontStyle: 'bold'
        });
        victoryText.setOrigin(0.5);
        
        // Fade out the text after a few seconds
        this.add.tween({
            targets: victoryText,
            alpha: 0,
            duration: 3000,
            delay: 2000,
            onComplete: () => {
                victoryText.destroy();
            }
        });
        
        // Clean up the emitter after it's done
        this.time.delayedCall(2000, () => {
            emitter.stop();
        });
    }
    
    function updateVisualFeedback(gameState) {
        // Add visual feedback for certain game events
        // This could include highlighting the bot with the highest score, etc.
        
        // Highlight the leading bot
        if (gameState.bots.length > 0) {
            // Find the bot with the highest score
            const leadingBot = gameState.bots.reduce((prev, current) => 
                (prev.score > current.score) ? prev : current
            );
            
            // Highlight the leading bot with a pulsing glow
            const botSprite = this.bots.children.entries.find(b => b.botId === leadingBot.id);
            if (botSprite) {
                // Visual indication for leading bot (could be more elaborate)
                botSprite.setTint(0x4CAF50); // Green tint for leading bot
            }
            
            // Reset tint for other bots
            this.bots.children.entries.forEach(botSprite => {
                if (botSprite.botId !== leadingBot.id) {
                    botSprite.clearTint();
                }
            });
        }
    }
    
    // Phaser update function
    function update(time, delta) {
        // Game logic updates happen via socket events
        // This function can be used for animations or effects not dependent on game state
    }
    
    // UI Event Handlers
    startMatchBtn.addEventListener('click', () => {
        // Create a new match
        fetch('/api/matches', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                botIds: ['bot1', 'bot2'], // Placeholder bot IDs
                gameMode: 'battle_royale'
            })
        })
        .then(response => response.json())
        .then(data => {
            currentMatchId = data.matchId;
            matchIdSpan.textContent = currentMatchId;
            matchStatusSpan.textContent = 'LIVE';
            matchInfoDiv.style.display = 'block';
            
            // Join the match room
            socket.emit('join_match', currentMatchId);
            
            console.log('Started match:', currentMatchId);
        })
        .catch(error => {
            console.error('Error starting match:', error);
        });
    });
    
    watchMatchBtn.addEventListener('click', () => {
        // Prompt for match ID to watch
        const matchId = prompt('Enter Match ID to watch:');
        if (matchId) {
            currentMatchId = matchId;
            matchIdSpan.textContent = currentMatchId;
            matchStatusSpan.textContent = 'WATCHING';
            matchInfoDiv.style.display = 'block';
            
            socket.emit('watch_match', currentMatchId);
        }
    });
    
    // DOM elements that might exist in updated UI
    const manageBotsBtn = document.getElementById('manage-bots');
    const codingChallengesBtn = document.getElementById('coding-challenges');
    const gamesMenuBtn = document.getElementById('games-menu');
    
    // Current match state
    let currentMatchId = null;
    let game = null;
    let currentUserBots = []; // Store user's bots
    let currentChallenge = null; // Store current challenge
    let challengeSolutions = []; // Store user's challenge solutions
    let availableGames = []; // Store available games
    
    createBotBtn.addEventListener('click', () => {
        // Show bot creation interface
        showBotEditor();
    });
    
    // Navigation buttons
    const startMatchBtn = document.getElementById('start-match');
    const watchMatchBtn = document.getElementById('watch-match');
    const createBotBtn = document.getElementById('create-bot');
    const manageBotsBtn = document.getElementById('manage-bots');
    const codingChallengesBtn = document.getElementById('coding-challenges');
    const gamesGalleryBtn = document.getElementById('games-gallery');
    
    // Game selection elements
    const gamesGalleryView = document.getElementById('games-gallery-view');
    const categoryFilter = document.getElementById('category-filter');
    const difficultyFilter = document.getElementById('difficulty-filter');
    const modeFilter = document.getElementById('mode-filter');
    const gameSearch = document.getElementById('game-search');
    const refreshGamesBtn = document.getElementById('refresh-games');
    const gamesGrid = document.getElementById('games-grid');
    
    // Add navigation event handlers
    if (gamesGalleryBtn) {
        gamesGalleryBtn.addEventListener('click', showGamesGallery);
    }
    
    if (codingChallengesBtn) {
        codingChallengesBtn.addEventListener('click', showCodingChallenges);
    }
    
    if (startMatchBtn) {
        startMatchBtn.addEventListener('click', startNewMatch);
    }
    
    if (watchMatchBtn) {
        watchMatchBtn.addEventListener('click', watchLiveMatch);
    }
    
    if (createBotBtn) {
        createBotBtn.addEventListener('click', createNewBot);
    }
    
    if (manageBotsBtn) {
        manageBotsBtn.addEventListener('click', showBotManagement);
    }
    
    // Add filter event handlers
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterGames);
    }
    
    if (difficultyFilter) {
        difficultyFilter.addEventListener('change', filterGames);
    }
    
    if (modeFilter) {
        modeFilter.addEventListener('change', filterGames);
    }
    
    if (gameSearch) {
        gameSearch.addEventListener('input', filterGames);
    }
    
    if (refreshGamesBtn) {
        refreshGamesBtn.addEventListener('click', refreshGames);
    }
    
    // Add event listeners to play buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('play-game-btn')) {
            const gameType = e.target.getAttribute('data-game');
            startGame(gameType);
        }
    });
    
    // Show games gallery view
    function showGamesGallery() {
        document.getElementById('games-gallery-view').style.display = 'block';
        document.querySelectorAll('#match-info, #controls').forEach(el => el.style.display = 'none');
        
        // Load and display games
        loadGames();
        
        // Update active navigation
        document.querySelectorAll('.nav-button').forEach(btn => btn.classList.remove('active'));
        document.getElementById('games-gallery').classList.add('active');
    }
    
    // Load games from the server
    async function loadGames() {
        try {
            const response = await fetch('/api/games');
            if (response.ok) {
                const games = await response.json();
                displayGames(games);
            } else {
                console.error('Failed to load games');
                // Display default games
                displayGames(getDefaultGames());
            }
        } catch (error) {
            console.error('Error loading games:', error);
            displayGames(getDefaultGames());
        }
    }
    
    // Get default games for fallback
    function getDefaultGames() {
        return [
            {
                id: 'chess',
                title: 'Chess Battle',
                description: 'Classical chess with AI programming challenges',
                category: 'strategy',
                difficulty: 'medium',
                players: '1-2',
                performance: 'excellent',
                icon: '♔',
                tags: ['strategy', 'programming', 'competitive']
            },
            {
                id: 'maze-runner',
                title: 'Maze Runner',
                description: 'Program bots to navigate complex mazes efficiently',
                category: 'puzzle',
                difficulty: 'medium',
                players: '1',
                performance: 'excellent',
                icon: '🤖',
                tags: ['puzzle', 'programming', 'solo']
            },
            {
                id: 'capture-the-flag',
                title: 'Capture the Flag',
                description: 'Team-based strategy with competitive gameplay',
                category: 'strategy',
                difficulty: 'hard',
                players: '2-4',
                performance: 'average',
                icon: '⚑',
                tags: ['strategy', 'multiplayer', 'competitive']
            },
            {
                id: 'tetris',
                title: 'Tetris Solver',
                description: 'Program bots to efficiently arrange falling blocks',
                category: 'puzzle',
                difficulty: 'easy',
                players: '1',
                performance: 'excellent',
                icon: '🟦',
                tags: ['puzzle', 'programming', 'solo']
            },
            {
                id: 'resource-war',
                title: 'Resource War',
                description: 'Economic strategy with resource management',
                category: 'strategy',
                difficulty: 'hard',
                players: '2-6',
                performance: 'good',
                icon: '💰',
                tags: ['strategy', 'economy', 'multiplayer']
            },
            {
                id: 'sokoban',
                title: 'Block Master',
                description: 'Sokoban-style puzzle solver with bot programming',
                category: 'puzzle',
                difficulty: 'medium',
                players: '1',
                performance: 'excellent',
                icon: '📦',
                tags: ['puzzle', 'programming', 'solo']
            },
            {
                id: 'bomberman',
                title: 'Bomber Bots',
                description: 'Classic bomberman with programmable bots',
                category: 'action',
                difficulty: 'medium',
                players: '2-8',
                performance: 'good',
                icon: '💣',
                tags: ['action', 'multiplayer', 'programming']
            },
            {
                id: 'trading-sim',
                title: 'Trading Bot',
                description: 'Financial trading with algorithmic strategies',
                category: 'simulation',
                difficulty: 'hard',
                players: '2-6',
                performance: 'average',
                icon: '📈',
                tags: ['simulation', 'strategy', 'programming']
            },
            {
                id: 'snake',
                title: 'Snake Solver',
                description: 'Program bots to achieve the highest score in Snake',
                category: 'puzzle',
                difficulty: 'easy',
                players: '1',
                performance: 'excellent',
                icon: '🐍',
                tags: ['puzzle', 'programming', 'solo']
            },
            {
                id: 'pacman',
                title: 'Pac-Man Pursuit',
                description: 'Competitive Pac-Man with enemy AIs',
                category: 'strategy',
                difficulty: 'medium',
                players: '2-4',
                performance: 'good',
                icon: '👻',
                tags: ['strategy', 'multiplayer', 'competitive']
            },
            {
                id: 'code-golf',
                title: 'Code Golf',
                description: 'Solve challenges with the fewest characters',
                category: 'programming',
                difficulty: 'hard',
                players: '1',
                performance: 'excellent',
                icon: '💻',
                tags: ['programming', 'code-golf', 'puzzle']
            },
            {
                id: '2048',
                title: '2048 Master',
                description: 'Program a bot to achieve the highest 2048 tile',
                category: 'puzzle',
                difficulty: 'medium',
                players: '1',
                performance: 'good',
                icon: '🔢',
                tags: ['puzzle', 'strategy', 'programming']
            },
            {
                id: 'minesweeper',
                title: 'Minesweeper Bot',
                description: 'Create a bot that efficiently plays minesweeper',
                category: 'puzzle',
                difficulty: 'hard',
                players: '1',
                performance: 'average',
                icon: '🚩',
                tags: ['puzzle', 'logic', 'programming']
            },
            {
                id: 'sudoku',
                title: 'Sudoku Solver',
                description: 'Program bots to solve Sudoku puzzles efficiently',
                category: 'puzzle',
                difficulty: 'hard',
                players: '1',
                performance: 'excellent',
                icon: '🧩',
                tags: ['puzzle', 'logic', 'programming']
            }
        ];
    }
    
    // Display games in the grid
    function displayGames(games) {
        const grid = document.getElementById('games-grid');
        if (!grid) return;
        
        grid.innerHTML = games.map(game => `
            <div class="game-card" data-category="${game.category}" data-difficulty="${game.difficulty}" data-mode="${game.players.includes('-') ? 'multi' : 'single'}">
                <div class="game-preview">
                    <div class="game-icon">${game.icon}</div>
                    <div class="game-stats">
                        <div class="stars">⭐⭐⭐⭐⭐</div>
                        <div class="popularity">★★★★★</div>
                    </div>
                </div>
                <div class="game-info">
                    <h3>${game.title}</h3>
                    <p>${game.description}</p>
                    <div class="game-tags">
                        <span class="tag ${game.category}">${game.category}</span>
                        <span class="tag ${game.difficulty}">${game.difficulty}</span>
                        <span class="tag ${game.players.includes('-') ? 'multi' : 'single'}">${game.players}P</span>
                    </div>
                    <div class="performance-indicator">
                        <div class="perf-bar">
                            <div class="perf-fill ${game.performance}"></div>
                        </div>
                        <span>${getPerformanceLabel(game.performance)}</span>
                    </div>
                </div>
                <button class="play-game-btn" data-game="${game.id}">Play Game</button>
            </div>
        `).join('');
    }
    
    // Get performance label text
    function getPerformanceLabel(performance) {
        switch(performance) {
            case 'excellent': return 'Excellent Performance';
            case 'good': return 'Good Performance';
            case 'average': return 'Average Performance';
            case 'poor': return 'Poor Performance';
            default: return 'Performance';
        }
    }
    
    // Filter games based on selections
    function filterGames() {
        const category = document.getElementById('category-filter').value || '';
        const difficulty = document.getElementById('difficulty-filter').value || '';
        const mode = document.getElementById('mode-filter').value || '';
        const searchQuery = document.getElementById('game-search').value.toLowerCase() || '';
        
        const gameCards = document.querySelectorAll('.game-card');
        
        gameCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category') || '';
            const cardDifficulty = card.getAttribute('data-difficulty') || '';
            const cardMode = card.getAttribute('data-mode') || '';
            const cardTitle = card.querySelector('h3').textContent.toLowerCase() || '';
            const cardDesc = card.querySelector('p').textContent.toLowerCase() || '';
            
            const matchesCategory = !category || cardCategory.includes(category);
            const matchesDifficulty = !difficulty || cardDifficulty.includes(difficulty);
            const matchesMode = !mode || cardMode.includes(mode);
            const matchesSearch = !searchQuery || cardTitle.includes(searchQuery) || cardDesc.includes(searchQuery);
            
            card.style.display = (matchesCategory && matchesDifficulty && matchesMode && matchesSearch) ? 'block' : 'none';
        });
    }
    
    // Refresh games list
    function refreshGames() {
        loadGames();
    }
    
    // Start a specific game
    async function startGame(gameType) {
        try {
            // Create a game detail overlay
            const gameDetail = document.createElement('div');
            gameDetail.id = 'game-detail-overlay';
            gameDetail.innerHTML = `
                <div class="game-detail">
                    <div class="game-detail-content">
                        <h3>Starting ${gameType.replace('-', ' ')}</h3>
                        <p>Preparing game environment...</p>
                        <div class="loading-spinner">⏳</div>
                        <div class="game-actions">
                            <button id="start-now">Start Game</button>
                            <button id="back-to-gallery">Back to Gallery</button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(gameDetail);
            
            // Add event listeners to the game detail
            document.getElementById('start-now').addEventListener('click', () => {
                // In a real implementation, this would connect to the specific game type
                alert(`Starting ${gameType.replace('-', ' ')} game! In a full implementation, this would load the game client.`);
                
                // For now, just remove the overlay and redirect to game
                document.getElementById('game-detail-overlay').remove();
                
                // Redirect to the appropriate game interface
                if (gameType.includes('chess') || gameType.includes('chess')) {
                    showCodingChallenges(); // Chess is under coding challenges for now
                } else if (gameType.includes('maze') || gameType.includes('runner')) {
                    showMazeGameInterface();
                } else if (gameType.includes('puzzle') || gameType.includes('sudoku') || gameType.includes('2048')) {
                    showPuzzleGameInterface();
                } else {
                    // Default to creating a new match
                    startNewMatch();
                }
            });
            
            document.getElementById('back-to-gallery').addEventListener('click', () => {
                document.getElementById('game-detail-overlay').remove();
            });
        } catch (error) {
            console.error('Error starting game:', error);
        }
    }
    
    // Show Maze Game Interface
    function showMazeGameInterface() {
        const mazeInterface = document.createElement('div');
        mazeInterface.id = 'maze-interface';
        mazeInterface.innerHTML = `
            <div class="game-overlay">
                <h2>Maze Runner Game</h2>
                <div class="game-controls">
                    <p>Program your bot to navigate to the goal!</p>
                    <div class="api-reference">
                        <h4>Available Functions:</h4>
                        <ul>
                            <li>moveForward()</li>
                            <li>moveBackward()</li>
                            <li>turnLeft()</li>
                            <li>turnRight()</li>
                            <li>scanFront()</li>
                            <li>scanLeft()</li>
                            <li>scanRight()</li>
                            <li>getMyPosition()</li>
                        </ul>
                    </div>
                    <textarea id="maze-bot-code" placeholder="Write your bot code here..."></textarea>
                    <div class="game-actions">
                        <button id="run-maze-bot">Run Bot</button>
                        <button id="stop-maze-bot">Stop</button>
                        <button id="back-to-maze-gallery">Back</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(mazeInterface);
        
        document.getElementById('run-maze-bot').addEventListener('click', () => {
            const code = document.getElementById('maze-bot-code').value;
            // Execute the maze bot in the game engine
            executeMazeBot(code);
        });
        
        document.getElementById('stop-maze-bot').addEventListener('click', () => {
            stopMazeBot();
        });
        
        document.getElementById('back-to-maze-gallery').addEventListener('click', () => {
            document.getElementById('maze-interface').remove();
        });
    }
    
    // Show Puzzle Game Interface
    function showPuzzleGameInterface() {
        const puzzleInterface = document.createElement('div');
        puzzleInterface.id = 'puzzle-interface';
        puzzleInterface.innerHTML = `
            <div class="game-overlay">
                <h2>Puzzle Solver Game</h2>
                <div class="game-controls">
                    <p>Select a puzzle to solve:</p>
                    <div class="puzzle-selector">
                        <div class="puzzle-option" data-puzzle="sudoku">
                            <h4>Sudoku Solver</h4>
                            <p>Solve Sudoku puzzles with minimal code</p>
                        </div>
                        <div class="puzzle-option" data-puzzle="2048">
                            <h4>2048 Bot</h4>
                            <p>Program a bot to achieve high scores in 2048</p>
                        </div>
                        <div class="puzzle-option" data-puzzle="minesweeper">
                            <h4>Minesweeper Solver</h4>
                            <p>Create a bot that efficiently plays minesweeper</p>
                        </div>
                    </div>
                    <div class="game-actions">
                        <button id="back-to-puzzle-gallery">Back</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(puzzleInterface);
        
        // Add click handlers for puzzle options
        document.querySelectorAll('.puzzle-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const puzzleType = e.currentTarget.getAttribute('data-puzzle');
                startPuzzleGame(puzzleType);
            });
        });
        
        document.getElementById('back-to-puzzle-gallery').addEventListener('click', () => {
            document.getElementById('puzzle-interface').remove();
        });
    }
    
    // Execute maze bot
    async function executeMazeBot(code) {
        const response = await fetch('/api/maze/run', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(`Maze completed in ${result.steps} steps!`);
        } else {
            alert(`Maze bot failed: ${result.error}`);
        }
    }
    
    // Stop maze bot
    function stopMazeBot() {
        // Implementation would stop the current bot execution
        alert('Stopping maze bot...');
    }
    
    // Start a specific puzzle game
    function startPuzzleGame(puzzleType) {
        document.getElementById('puzzle-interface').remove();
        
        const puzzleGameDiv = document.createElement('div');
        puzzleGameDiv.id = 'puzzle-game';
        puzzleGameDiv.innerHTML = `
            <div class="puzzle-game-overlay">
                <h2>${puzzleType.charAt(0).toUpperCase() + puzzleType.slice(1)} Solver</h2>
                <div class="puzzle-controls">
                    <div id="${puzzleType}-board"></div>
                    <textarea id="${puzzleType}-code" placeholder="Write your ${puzzleType} solving code..."></textarea>
                    <div class="puzzle-actions">
                        <button id="run-${puzzleType}-solver">Run Solver</button>
                        <button id="reset-${puzzleType}">Reset</button>
                        <button id="back-from-${puzzleType}">Back</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(puzzleGameDiv);
        
        document.getElementById(`run-${puzzleType}-solver`).addEventListener('click', () => {
            const code = document.getElementById(`${puzzleType}-code`).value;
            runPuzzleSolver(puzzleType, code);
        });
        
        document.getElementById(`reset-${puzzleType}`).addEventListener('click', () => {
            resetPuzzle(puzzleType);
        });
        
        document.getElementById(`back-from-${puzzleType}`).addEventListener('click', () => {
            document.getElementById('puzzle-game').remove();
        });
    }
    
    // Run puzzle solver
    async function runPuzzleSolver(puzzleType, code) {
        const response = await fetch(`/api/puzzles/${puzzleType}/solve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(`${puzzleType} puzzle solved successfully!`);
        } else {
            alert(`Puzzle solver failed: ${result.error}`);
        }
    }
    
    // Reset puzzle
    function resetPuzzle(puzzleType) {
        // Implementation would reset the puzzle to initial state
        alert(`Resetting ${puzzleType} puzzle...`);
    }
    
    // Add games menu button if it exists
    if (gamesMenuBtn) {
        gamesMenuBtn.addEventListener('click', () => {
            showGamesMenu();
        });
    }
    
    // Fetch user's bots from the backend
    async function loadUserBots() {
        try {
            const response = await fetch('/api/bots');
            if (response.ok) {
                currentUserBots = await response.json();
                console.log('Loaded user bots:', currentUserBots);
            } else {
                console.error('Failed to load user bots');
            }
        } catch (error) {
            console.error('Error loading user bots:', error);
        }
    }
    
    function showBotEditor(bot = null) {
        // Create bot editor overlay with tabs for visual and code editors
        const editorDiv = document.createElement('div');
        editorDiv.id = 'bot-editor';
        editorDiv.innerHTML = `
            <h2>${bot ? 'Edit Bot' : 'Create New Bot'}</h2>
            <div class="editor-tabs">
                <button id="visual-tab" class="tab-btn active">Visual Editor</button>
                <button id="code-tab" class="tab-btn">Code Editor</button>
            </div>
            <input type="text" id="bot-name" placeholder="Bot Name" value="${bot ? bot.name : 'My Bot'}">
            <div id="visual-editor" class="editor-content">
                <div id="block-palette">
                    <h3>Blocks</h3>
                    <div class="block-category">
                        <h4>Movement</h4>
                        <div class="block" draggable="true" data-type="moveForward">Move Forward</div>
                        <div class="block" draggable="true" data-type="moveBackward">Move Backward</div>
                        <div class="block" draggable="true" data-type="turnLeft">Turn Left</div>
                        <div class="block" draggable="true" data-type="turnRight">Turn Right</div>
                    </div>
                    <div class="block-category">
                        <h4>Actions</h4>
                        <div class="block" draggable="true" data-type="shoot">Shoot</div>
                        <div class="block" draggable="true" data-type="scan">Scan</div>
                        <div class="block" draggable="true" data-type="wait">Wait</div>
                    </div>
                    <div class="block-category">
                        <h4>Control</h4>
                        <div class="block" draggable="true" data-type="if">If</div>
                        <div class="block" draggable="true" data-type="while">While Loop</div>
                        <div class="block" draggable="true" data-type="random">Random</div>
                    </div>
                </div>
                <div id="workspace">
                    <div id="workspace-area">
                        <div class="instruction" data-type="start">Start</div>
                    </div>
                </div>
            </div>
            <textarea id="bot-code" class="editor-content" style="display:none;" placeholder="Enter your bot code here...">
${bot ? bot.code : `// Bot API functions available:
// moveForward(), moveBackward()
// turnLeft(), turnRight()
// shoot(), scan(), wait()

// Example simple bot that moves and turns
let action = Math.random() > 0.7 ? turnRight() : moveForward();
return action;`}
            </textarea>
            <div id="bot-actions">
                <button id="save-bot">${bot ? 'Update Bot' : 'Save Bot'}</button>
                <button id="cancel-bot">Cancel</button>
                <button id="test-bot">Test Bot</button>
            </div>
        `;
        
        document.body.appendChild(editorDiv);
        document.getElementById('bot-editor').style.display = 'block';
        
        // If editing an existing bot, load its code into the appropriate editor
        if (bot) {
            if (document.getElementById('visual-tab').classList.contains('active')) {
                // Need to convert code to visual blocks - simplified for now
                document.getElementById('bot-code').value = bot.code;
            } else {
                document.getElementById('bot-code').value = bot.code;
            }
        }
        
        // Set up visual editor interactions
        setupVisualEditor();
        
        // Set up tab switching
        document.getElementById('visual-tab').addEventListener('click', () => {
            document.getElementById('visual-tab').classList.add('active');
            document.getElementById('code-tab').classList.remove('active');
            document.getElementById('visual-editor').style.display = 'flex';
            document.getElementById('bot-code').style.display = 'none';
        });
        
        document.getElementById('code-tab').addEventListener('click', () => {
            document.getElementById('code-tab').classList.add('active');
            document.getElementById('visual-tab').classList.remove('active');
            document.getElementById('visual-editor').style.display = 'none';
            document.getElementById('bot-code').style.display = 'block';
        });
        
        // Set up event listeners for the editor
        document.getElementById('save-bot').addEventListener('click', () => saveBot(bot ? bot.id : null));
        document.getElementById('cancel-bot').addEventListener('click', () => {
            document.getElementById('bot-editor').remove();
        });
        document.getElementById('test-bot').addEventListener('click', testBot);
    }
    
    function setupVisualEditor() {
        // Make blocks draggable
        const blocks = document.querySelectorAll('#block-palette .block');
        blocks.forEach(block => {
            block.draggable = true;
            block.addEventListener('dragstart', handleDragStart);
        });
        
        // Set up drop zone
        const workspace = document.getElementById('workspace-area');
        workspace.addEventListener('dragover', handleDragOver);
        workspace.addEventListener('drop', handleDrop);
    }
    
    let dragData = null;
    
    function handleDragStart(e) {
        dragData = {
            type: e.target.getAttribute('data-type'),
            text: e.target.textContent
        };
    }
    
    function handleDragOver(e) {
        e.preventDefault();
    }
    
    function handleDrop(e) {
        e.preventDefault();
        if (!dragData) return;
        
        // Create a new instruction block in the workspace
        const instruction = document.createElement('div');
        instruction.className = 'instruction';
        instruction.setAttribute('data-type', dragData.type);
        instruction.innerHTML = `
            <span class="instruction-text">${dragData.text}</span>
            <button class="delete-btn" onclick="this.parentElement.remove()">×</button>
        `;
        instruction.draggable = true;
        instruction.addEventListener('dragstart', (e) => {
            // Make workspace instructions draggable to reorder
            e.dataTransfer.setData('text/plain', instruction.outerHTML);
            instruction.style.opacity = '0.5';
        });
        instruction.addEventListener('dragend', () => {
            instruction.style.opacity = '1';
        });
        
        // Add to workspace
        document.getElementById('workspace-area').appendChild(instruction);
        
        // Generate code from visual blocks
        generateCodeFromBlocks();
        
        dragData = null;
    }
    
    function generateCodeFromBlocks() {
        const instructions = document.querySelectorAll('#workspace-area .instruction');
        let code = "// Generated code from visual blocks\n";
        
        // Skip the start block
        for (let i = 1; i < instructions.length; i++) {
            const instruction = instructions[i];
            const type = instruction.getAttribute('data-type');
            
            switch(type) {
                case 'moveForward':
                    code += "moveForward();\n";
                    break;
                case 'moveBackward':
                    code += "moveBackward();\n";
                    break;
                case 'turnLeft':
                    code += "turnLeft();\n";
                    break;
                case 'turnRight':
                    code += "turnRight();\n";
                    break;
                case 'shoot':
                    code += "shoot();\n";
                    break;
                case 'scan':
                    code += "scan();\n";
                    break;
                case 'wait':
                    code += "wait();\n";
                    break;
                case 'if':
                    code += "if (/* condition */) {\n  // action\n}\n";
                    break;
                case 'while':
                    code += "while (/* condition */) {\n  // action\n}\n";
                    break;
                case 'random':
                    code += "Math.random() > 0.5 ? action1 : action2;\n";
                    break;
            }
        }
        
        // Add return statement
        code += "\nreturn { action: 'wait' }; // Default action";
        
        document.getElementById('bot-code').value = code;
    }
    
    async function saveBot(botId = null) {
        const botName = document.getElementById('bot-name').value;
        const botCode = document.getElementById('bot-code').value;
        
        if (!botName || !botCode) {
            alert('Please provide both a name and code for your bot');
            return;
        }
        
        const botData = {
            userId: 'current_user', // Placeholder for actual user ID
            name: botName,
            code: botCode,
            language: 'javascript'
        };
        
        try {
            let response;
            if (botId) {
                // Update existing bot
                response = await fetch(`/api/bots/${botId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(botData)
                });
            } else {
                // Create new bot
                response = await fetch('/api/bots', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(botData)
                });
            }
            
            if (response.ok) {
                const savedBot = await response.json();
                if (!botId) {
                    currentUserBots.push(savedBot);
                } else {
                    const index = currentUserBots.findIndex(b => b.id === botId);
                    if (index !== -1) {
                        currentUserBots[index] = savedBot;
                    }
                }
                
                document.getElementById('bot-editor').remove();
                alert(`Bot "${botName}" saved successfully!`);
                loadUserBots(); // Refresh the bot list
            } else {
                const error = await response.json();
                alert(`Error saving bot: ${error.error}`);
            }
        } catch (error) {
            console.error('Error saving bot:', error);
            alert('Error saving bot: ' + error.message);
        }
    }
    
    function testBot() {
        // In a real implementation, this would run the bot in a test environment
        console.log("Testing bot...");
        const botCode = document.getElementById('bot-code').value;
        console.log("Bot code:", botCode);
        alert("Bot test completed! In a real implementation, this would run the bot in a test arena.");
    }
    
    function showBotManagement() {
        // Create bot management interface
        const managementDiv = document.createElement('div');
        managementDiv.id = 'bot-management';
        managementDiv.innerHTML = `
            <h2>Bot Management</h2>
            <div id="bot-list">
                <h3>Your Bots</h3>
                <div id="bots-container"></div>
            </div>
            <div id="bot-actions">
                <button id="close-management">Close</button>
            </div>
        `;
        
        document.body.appendChild(managementDiv);
        
        // Load and display bots
        loadAndDisplayBots();
        
        // Set up event listeners
        document.getElementById('close-management').addEventListener('click', () => {
            document.getElementById('bot-management').remove();
        });
    }
    
    async function loadAndDisplayBots() {
        // Load bots if not already loaded
        if (currentUserBots.length === 0) {
            await loadUserBots();
        }
        
        // Display bots in the management interface
        const container = document.getElementById('bots-container');
        
        if (currentUserBots.length === 0) {
            container.innerHTML = '<p>No bots created yet. <button id="create-first-bot">Create your first bot</button></p>';
            document.getElementById('create-first-bot').addEventListener('click', () => {
                showBotEditor();
                document.getElementById('bot-management').remove();
            });
            return;
        }
        
        const botsHtml = currentUserBots.map(bot => `
            <div class="bot-item">
                <div class="bot-info">
                    <h4>${bot.name}</h4>
                    <p>ID: ${bot.id}</p>
                    <p>Updated: ${new Date(bot.lastUpdated).toLocaleDateString()}</p>
                </div>
                <div class="bot-actions">
                    <button class="edit-bot" data-id="${bot.id}">Edit</button>
                    <button class="run-bot" data-id="${bot.id}">Run</button>
                    <button class="delete-bot" data-id="${bot.id}">Delete</button>
                </div>
            </div>
        `).join('');
        
        container.innerHTML = botsHtml;
        
        // Add event listeners to the bot action buttons
        document.querySelectorAll('.edit-bot').forEach(button => {
            button.addEventListener('click', (e) => {
                const botId = e.target.getAttribute('data-id');
                const bot = currentUserBots.find(b => b.id === botId);
                showBotEditor(bot);
                document.getElementById('bot-management').remove();
            });
        });
        
        document.querySelectorAll('.run-bot').forEach(button => {
            button.addEventListener('click', (e) => {
                const botId = e.target.getAttribute('data-id');
                // Start a match with this bot
                startMatchWithBot(botId);
                document.getElementById('bot-management').remove();
            });
        });
        
        document.querySelectorAll('.delete-bot').forEach(button => {
            button.addEventListener('click', async (e) => {
                const botId = e.target.getAttribute('data-id');
                if (confirm('Are you sure you want to delete this bot?')) {
                    try {
                        const response = await fetch(`/api/bots/${botId}`, {
                            method: 'DELETE'
                        });
                        
                        if (response.ok) {
                            // Remove from local array
                            currentUserBots = currentUserBots.filter(b => b.id !== botId);
                            // Refresh the display
                            loadAndDisplayBots();
                            alert('Bot deleted successfully');
                        } else {
                            alert('Failed to delete bot');
                        }
                    } catch (error) {
                        console.error('Error deleting bot:', error);
                        alert('Error deleting bot: ' + error.message);
                    }
                }
            });
        });
    }
    
    function startMatchWithBot(botId) {
        // Create a match with the selected bot
        fetch('/api/matches', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                botIds: [botId, 'offline_basic_1'], // Play against a basic offline bot
                gameMode: 'practice'
            })
        })
        .then(response => response.json())
        .then(data => {
            currentMatchId = data.matchId;
            matchIdSpan.textContent = currentMatchId;
            matchStatusSpan.textContent = 'LIVE';
            matchInfoDiv.style.display = 'block';
            
            // Join the match room
            socket.emit('join_match', currentMatchId);
            
            console.log('Started match with bot:', currentMatchId);
        })
        .catch(error => {
            console.error('Error starting match:', error);
        });
    }
    
    function showCodingChallenges() {
        // Create coding challenges interface
        const challengesDiv = document.createElement('div');
        challengesDiv.id = 'coding-challenges';
        challengesDiv.innerHTML = `
            <div class="challenges-header">
                <h2>Coding Challenges</h2>
                <div class="challenges-controls">
                    <select id="challenge-category">
                        <option value="">All Categories</option>
                        <option value="algorithms">Algorithms</option>
                        <option value="strings">Strings</option>
                        <option value="arrays">Arrays</option>
                        <option value="math">Math</option>
                    </select>
                    <select id="challenge-difficulty">
                        <option value="">All Difficulties</option>
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                    </select>
                </div>
            </div>
            <div id="challenges-list">
                <div id="challenges-container"></div>
            </div>
            <div id="challenge-view" style="display:none;">
                <div id="challenge-header">
                    <h3 id="challenge-title">Challenge Title</h3>
                    <div id="challenge-meta">
                        <span id="challenge-difficulty-label">Difficulty: <span class="difficulty"></span></span>
                        <span id="challenge-char-limit">Max: <span class="char-limit"></span> chars</span>
                    </div>
                    <p id="challenge-description">Challenge description</p>
                </div>
                <div id="challenge-editor">
                    <div id="editor-header">
                        <div id="char-counter">Characters: <span id="char-count">0</span>/<span id="max-chars">0</span></div>
                        <div id="optimization-tools">
                            <button id="minify-code">Minify</button>
                            <button id="suggest-optimizations">Optimize</button>
                        </div>
                    </div>
                    <textarea id="challenge-code" placeholder="Write your solution here..."></textarea>
                    <div id="test-results"></div>
                    <div id="challenge-actions">
                        <button id="run-tests">Run Tests</button>
                        <button id="submit-solution">Submit Solution</button>
                        <button id="back-to-list">Back to List</button>
                    </div>
                </div>
            </div>
            <div id="leaderboard-view" style="display:none;">
                <h3>Leaderboard</h3>
                <div id="leaderboard-results"></div>
                <button id="back-to-challenge">Back to Challenge</button>
            </div>
        `;
        
        document.body.appendChild(challengesDiv);
        
        // Load and display challenges
        loadAndDisplayChallenges();
        
        // Set up event listeners
        document.getElementById('challenge-category').addEventListener('change', loadAndDisplayChallenges);
        document.getElementById('challenge-difficulty').addEventListener('change', loadAndDisplayChallenges);
        
        document.getElementById('back-to-list').addEventListener('click', () => {
            document.getElementById('challenge-view').style.display = 'none';
            document.getElementById('challenges-list').style.display = 'block';
        });
    }
    
    async function loadAndDisplayChallenges() {
        const category = document.getElementById('challenge-category').value;
        const difficulty = document.getElementById('challenge-difficulty').value;
        
        try {
            let url = '/api/challenges';
            const params = new URLSearchParams();
            if (category) params.append('category', category);
            if (difficulty) params.append('difficulty', difficulty);
            
            if (params.toString()) {
                url += '?' + params.toString();
            }
            
            const response = await fetch(url);
            if (response.ok) {
                const challenges = await response.json();
                displayChallenges(challenges);
            } else {
                console.error('Failed to load challenges');
            }
        } catch (error) {
            console.error('Error loading challenges:', error);
        }
    }
    
    function displayChallenges(challenges) {
        const container = document.getElementById('challenges-container');
        
        if (challenges.length === 0) {
            container.innerHTML = '<p>No challenges found.</p>';
            return;
        }
        
        const challengesHtml = challenges.map(challenge => `
            <div class="challenge-item" data-id="${challenge.id}">
                <div class="challenge-info">
                    <h4>${challenge.title}</h4>
                    <p class="challenge-desc">${challenge.description}</p>
                    <div class="challenge-meta">
                        <span class="difficulty ${challenge.difficulty}">${challenge.difficulty}</span>
                        <span class="category">${challenge.category}</span>
                        <span class="char-limit">Max: ${challenge.constraints.maxChars} chars</span>
                    </div>
                </div>
                <button class="start-challenge-btn" data-id="${challenge.id}">Start Challenge</button>
            </div>
        `).join('');
        
        container.innerHTML = challengesHtml;
        
        // Add event listeners to challenge buttons
        document.querySelectorAll('.start-challenge-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const challengeId = e.target.getAttribute('data-id');
                loadChallenge(challengeId);
            });
        });
    }
    
    async function loadChallenge(challengeId) {
        try {
            const response = await fetch(`/api/challenges/${challengeId}`);
            if (response.ok) {
                currentChallenge = await response.json();
                
                // Show challenge view and hide list
                document.getElementById('challenges-list').style.display = 'none';
                document.getElementById('challenge-view').style.display = 'block';
                
                // Populate challenge info
                document.getElementById('challenge-title').textContent = currentChallenge.title;
                document.getElementById('challenge-description').textContent = currentChallenge.description;
                document.querySelector('#challenge-meta .difficulty').textContent = currentChallenge.difficulty;
                document.querySelector('#challenge-meta .char-limit').textContent = currentChallenge.constraints.maxChars;
                
                // Set initial code
                document.getElementById('challenge-code').value = currentChallenge.initialCode;
                
                // Update character count
                updateCharCount();
                
                // Set up editor event listeners
                setupChallengeEditor();
            } else {
                console.error('Failed to load challenge');
            }
        } catch (error) {
            console.error('Error loading challenge:', error);
        }
    }
    
    function setupChallengeEditor() {
        const codeEditor = document.getElementById('challenge-code');
        
        // Update character count as user types
        codeEditor.addEventListener('input', updateCharCount);
        
        // Set up minify button
        document.getElementById('minify-code').addEventListener('click', minifyCode);
        
        // Set up optimization suggestions button
        document.getElementById('suggest-optimizations').addEventListener('click', showOptimizationSuggestions);
        
        // Set up run tests button
        document.getElementById('run-tests').addEventListener('click', runChallengeTests);
        
        // Set up submit solution button
        document.getElementById('submit-solution').addEventListener('click', submitChallengeSolution);
        
        // Set up back to challenge button in leaderboard view
        document.getElementById('back-to-challenge').addEventListener('click', () => {
            document.getElementById('leaderboard-view').style.display = 'none';
            document.getElementById('challenge-view').style.display = 'block';
        });
    }
    
    function updateCharCount() {
        const code = document.getElementById('challenge-code').value;
        const charCount = code.replace(/\s/g, '').length; // Count without whitespace
        const maxChars = currentChallenge.constraints.maxChars;
        
        document.getElementById('char-count').textContent = charCount;
        document.getElementById('max-chars').textContent = maxChars;
        
        // Update counter color based on character limit
        const counterElement = document.getElementById('char-counter');
        if (charCount > maxChars) {
            counterElement.style.color = '#ff4444';
        } else if (charCount > maxChars * 0.9) {
            counterElement.style.color = '#ffaa00';
        } else {
            counterElement.style.color = '#ffffff';
        }
    }
    
    function minifyCode() {
        const code = document.getElementById('challenge-code').value;
        // In a real implementation, this would call a proper minifier
        // For now, we'll just remove extra whitespace
        const minified = code.replace(/\s+/g, ' ').trim();
        document.getElementById('challenge-code').value = minified;
        updateCharCount();
    }
    
    function showOptimizationSuggestions() {
        const code = document.getElementById('challenge-code').value;
        // In a real implementation, this would call the backend for suggestions
        alert('In a full implementation, this would show code optimization suggestions');
        console.log('Code optimization suggestions would be generated here');
    }
    
    async function runChallengeTests() {
        const code = document.getElementById('challenge-code').value;
        const testResultsDiv = document.getElementById('test-results');
        
        try {
            // In a real implementation, we would run tests in a controlled environment
            // For now, we'll just show a message
            testResultsDiv.innerHTML = '<p>Tests would run in a sandboxed environment (simulated)</p>';
        } catch (error) {
            testResultsDiv.innerHTML = `<p style="color: #ff4444;">Error: ${error.message}</p>`;
        }
    }
    
    async function submitChallengeSolution() {
        const code = document.getElementById('challenge-code').value;
        const charCount = code.replace(/\s/g, '').length;
        const maxChars = currentChallenge.constraints.maxChars;
        
        if (charCount > maxChars) {
            alert(`Code is too long! ${charCount} characters, max is ${maxChars}`);
            return;
        }
        
        try {
            const response = await fetch(`/api/challenges/${currentChallenge.id}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: 'current_user', // Placeholder
                    code: code
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                alert(`Solution accepted! ${result.charCount} characters used`);
                
                // Show leaderboard
                showChallengeLeaderboard(currentChallenge.id);
            } else {
                alert(`Submission failed: ${result.error || result.message}`);
            }
        } catch (error) {
            console.error('Error submitting solution:', error);
            alert('Error submitting solution');
        }
    }
    
    async function showChallengeLeaderboard(challengeId) {
        try {
            const response = await fetch(`/api/challenges/${challengeId}/leaderboard`);
            if (response.ok) {
                const leaderboard = await response.json();
                
                // Show leaderboard view
                document.getElementById('challenge-view').style.display = 'none';
                document.getElementById('leaderboard-view').style.display = 'block';
                
                // Display leaderboard
                const leaderboardHtml = leaderboard.map((entry, index) => `
                    <div class="leaderboard-entry">
                        <span class="rank">${index + 1}.</span>
                        <span class="user">${entry.userId}</span>
                        <span class="chars">${entry.charCount} chars</span>
                    </div>
                `).join('');
                
                document.getElementById('leaderboard-results').innerHTML = leaderboardHtml;
            } else {
                console.error('Failed to load leaderboard');
            }
        } catch (error) {
            console.error('Error loading leaderboard:', error);
        }
    }
    
    async function showGamesMenu() {
        // Create games menu interface
        const gamesMenuDiv = document.createElement('div');
        gamesMenuDiv.id = 'games-menu';
        gamesMenuDiv.innerHTML = `
            <div class="games-header">
                <h2>Game Selection</h2>
                <div class="games-controls">
                    <select id="game-category">
                        <option value="">All Categories</option>
                        <option value="puzzle">Puzzles</option>
                        <option value="strategy">Strategy</option>
                        <option value="action">Action</option>
                        <option value="programming">Programming</option>
                        <option value="simulation">Simulation</option>
                    </select>
                    <select id="game-mode">
                        <option value="">All Modes</option>
                        <option value="single-player">Single Player</option>
                        <option value="multiplayer">Multiplayer</option>
                        <option value="pvp">PvP</option>
                        <option value="survival">Survival</option>
                        <option value="competition">Competition</option>
                    </select>
                </div>
            </div>
            <div id="games-list">
                <div id="games-container"></div>
            </div>
            <div id="game-detail-view" style="display:none;">
                <div id="game-detail-header">
                    <h3 id="game-detail-title">Game Title</h3>
                    <div id="game-detail-meta">
                        <span class="difficulty">Difficulty: <span id="game-difficulty"></span></span>
                        <span class="players">Players: <span id="game-players"></span></span>
                        <span class="duration">Duration: <span id="game-duration"></span></span>
                    </div>
                    <p id="game-description">Game description</p>
                </div>
                <div id="game-actions">
                    <button id="play-game">Play Solo</button>
                    <button id="play-multi">Play Multiplayer</button>
                    <button id="join-competition">Join Competition</button>
                    <button id="back-to-games">Back to Games</button>
                </div>
            </div>
            <div id="competition-view" style="display:none;">
                <h3>Competition Center</h3>
                <div id="active-competitions"></div>
                <div id="join-competition-form">
                    <h4>Join a Competition</h4>
                    <input type="text" id="competition-id" placeholder="Enter Competition ID">
                    <button id="join-competition-by-id">Join</button>
                </div>
                <button id="back-to-game-detail">Back to Game</button>
            </div>
        `;
        
        document.body.appendChild(gamesMenuDiv);
        
        // Load and display games
        loadAndDisplayGames();
        
        // Set up event listeners
        document.getElementById('game-category').addEventListener('change', loadAndDisplayGames);
        document.getElementById('game-mode').addEventListener('change', loadAndDisplayGames);
        document.getElementById('back-to-games').addEventListener('click', () => {
            document.getElementById('game-detail-view').style.display = 'none';
            document.getElementById('games-list').style.display = 'block';
        });
        document.getElementById('back-to-game-detail').addEventListener('click', () => {
            document.getElementById('competition-view').style.display = 'none';
            document.getElementById('game-detail-view').style.display = 'block';
        });
        document.getElementById('join-competition-by-id').addEventListener('click', joinCompetitionById);
    }
    
    async function loadAndDisplayGames() {
        const category = document.getElementById('game-category').value;
        const gameMode = document.getElementById('game-mode').value;
        
        try {
            let url = '/api/games';
            const params = new URLSearchParams();
            if (category) params.append('category', category);
            if (gameMode) params.append('gameMode', gameMode);
            
            if (params.toString()) {
                url += '?' + params.toString();
            }
            
            const response = await fetch(url);
            if (response.ok) {
                availableGames = await response.json();
                displayGames(availableGames);
            } else {
                console.error('Failed to load games');
            }
        } catch (error) {
            console.error('Error loading games:', error);
        }
    }
    
    function displayGames(games) {
        const container = document.getElementById('games-container');
        
        if (games.length === 0) {
            container.innerHTML = '<p>No games found.</p>';
            return;
        }
        
        const gamesHtml = games.map(game => `
            <div class="game-item" data-id="${game.id}">
                <div class="game-info">
                    <h4>${game.title}</h4>
                    <p class="game-desc">${game.description}</p>
                    <div class="game-meta">
                        <span class="category">${game.category}</span>
                        <span class="difficulty ${game.difficulty}">${game.difficulty}</span>
                        <span class="players">Players: ${game.minPlayers}-${game.maxPlayers}</span>
                        <span class="duration">Duration: ${game.duration}</span>
                        <span class="mode">${game.gameMode}</span>
                    </div>
                </div>
                <button class="play-game-btn" data-id="${game.id}">Play Game</button>
            </div>
        `).join('');
        
        container.innerHTML = gamesHtml;
        
        // Add event listeners to game buttons
        document.querySelectorAll('.play-game-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const gameId = e.target.getAttribute('data-id');
                showGameDetails(gameId);
            });
        });
    }
    
    function showGameDetails(gameId) {
        const game = availableGames.find(g => g.id === gameId);
        if (!game) return;
        
        // Populate game details
        document.getElementById('game-detail-title').textContent = game.title;
        document.getElementById('game-description').textContent = game.description;
        document.getElementById('game-difficulty').textContent = game.difficulty;
        document.getElementById('game-players').textContent = `${game.minPlayers}-${game.maxPlayers}`;
        document.getElementById('game-duration').textContent = game.duration;
        
        // Update button functionality based on game mode
        updateGameDetailButtons(game);
        
        // Show game detail view and hide list
        document.getElementById('games-list').style.display = 'none';
        document.getElementById('game-detail-view').style.display = 'block';
    }
    
    function updateGameDetailButtons(game) {
        const playGameBtn = document.getElementById('play-game');
        const playMultiBtn = document.getElementById('play-multi');
        const joinCompBtn = document.getElementById('join-competition');
        
        // Initially show all buttons
        playGameBtn.style.display = 'inline-block';
        playMultiBtn.style.display = 'inline-block';
        joinCompBtn.style.display = 'inline-block';
        
        // Adjust based on game capabilities
        if (game.minPlayers === 1 && game.maxPlayers === 1) {
            // Single player game
            playMultiBtn.style.display = 'none';
        } else if (game.minPlayers > 1) {
            // Multiplayer only
            playGameBtn.style.display = 'none';
        }
        
        // Hide competition button for single-player games or if competition not supported
        if (game.minPlayers === 1 && game.maxPlayers === 1) {
            joinCompBtn.style.display = 'none';
        }
        
        // Add event listeners
        playGameBtn.onclick = () => startGameSession(game.id, 'single');
        playMultiBtn.onclick = () => startGameSession(game.id, 'multi');
        joinCompBtn.onclick = () => showCompetitionView(game.id);
    }
    
    async function startGameSession(gameId, mode) {
        try {
            const response = await fetch(`/api/games/${gameId}/session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    playerIds: ['current_user'], // Placeholder
                    options: { mode, difficulty: 'medium' }
                })
            });
            
            if (response.ok) {
                const session = await response.json();
                alert(`Started game session: ${session.id}`);
                console.log('Game session created:', session);
                
                // In a real implementation, this would launch the actual game
                // For now, we'll just close the menu
                document.getElementById('games-menu').remove();
            } else {
                const error = await response.json();
                alert(`Error starting game: ${error.error}`);
            }
        } catch (error) {
            console.error('Error starting game session:', error);
            alert('Error starting game session');
        }
    }
    
    function showCompetitionView(gameId) {
        // Show competition view
        document.getElementById('game-detail-view').style.display = 'none';
        document.getElementById('competition-view').style.display = 'block';
        
        // Load active competitions for this game
        loadActiveCompetitions(gameId);
    }
    
    async function loadActiveCompetitions(gameId) {
        try {
            // In a real implementation, we would get competitions related to this game
            // For now, we'll simulate some competitions
            const competitions = [
                {
                    id: 'comp_abc123',
                    title: 'Weekly Puzzle Challenge',
                    type: 'puzzle',
                    players: 8,
                    maxPlayers: 20,
                    timeLeft: '2d 5h',
                    prize: '500 coins'
                },
                {
                    id: 'comp_def456',
                    title: 'Speed Run Tournament',
                    type: 'action',
                    players: 12,
                    maxPlayers: 16,
                    timeLeft: '1d 8h',
                    prize: '1000 coins'
                },
                {
                    id: 'comp_ghi789',
                    title: 'Code Golf Masters',
                    type: 'programming',
                    players: 5,
                    maxPlayers: 10,
                    timeLeft: '3d 12h',
                    prize: '750 coins'
                }
            ];
            
            const container = document.getElementById('active-competitions');
            const competitionsHtml = competitions.map(comp => `
                <div class="competition-item">
                    <div class="competition-info">
                        <h4>${comp.title}</h4>
                        <p>Type: ${comp.type}</p>
                        <p>Players: ${comp.players}/${comp.maxPlayers}</p>
                        <p>Time Left: ${comp.timeLeft}</p>
                        <p>Prize: ${comp.prize}</p>
                    </div>
                    <button class="join-competition-btn" data-id="${comp.id}">Join</button>
                </div>
            `).join('');
            
            container.innerHTML = competitionsHtml;
            
            // Add event listeners to join buttons
            document.querySelectorAll('.join-competition-btn').forEach(button => {
                button.addEventListener('click', (e) => {
                    const compId = e.target.getAttribute('data-id');
                    joinCompetition(compId);
                });
            });
        } catch (error) {
            console.error('Error loading competitions:', error);
        }
    }
    
    async function joinCompetition(competitionId) {
        try {
            const response = await fetch(`/api/competitions/${competitionId}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: 'current_user' // Placeholder
                })
            });
            
            if (response.ok) {
                const competition = await response.json();
                alert(`Successfully joined competition: ${competition.title}`);
                console.log('Joined competition:', competition);
                
                // Close the games menu
                document.getElementById('games-menu').remove();
            } else {
                const error = await response.json();
                alert(`Error joining competition: ${error.error}`);
            }
        } catch (error) {
            console.error('Error joining competition:', error);
            alert('Error joining competition');
        }
    }
    
    async function joinCompetitionById() {
        const compId = document.getElementById('competition-id').value;
        if (!compId) {
            alert('Please enter a competition ID');
            return;
        }
        
        await joinCompetition(compId);
    }
    
    // Initialize the game
    initGame();
    
    // Handle window resize
    window.addEventListener('resize', () => {
        if (game) {
            game.scale.resize(window.innerWidth, window.innerHeight);
        }
    });
});