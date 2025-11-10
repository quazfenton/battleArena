class PacManGame {
  constructor(container, socket, players, playerIndex, playerName) {
    this.container = container;
    this.socket = socket;
    this.players = players;
    this.playerIndex = playerIndex;
    this.playerName = playerName;
    
    const config = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: container,
      backgroundColor: '#000000',
      scene: new PacManScene(this)
    };

    this.game = new Phaser.Game(config);
  }

  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}

class PacManScene extends Phaser.Scene {
  constructor(gameInstance) {
    super({ key: 'PacMan' });
    this.gameInstance = gameInstance;
  }

  create() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.powerPelletActive = false;
    
    // Grid settings
    this.tileSize = 20;
    this.gridWidth = 28;
    this.gridHeight = 31;
    this.offsetX = 100;
    this.offsetY = 50;
    
    // Create maze
    this.maze = this.createMaze();
    this.dots = [];
    this.powerPellets = [];
    this.placeDots();
    
    // Pac-Man
    this.pacman = {
      x: 14,
      y: 23,
      direction: { x: 0, y: 0 },
      nextDirection: { x: 0, y: 0 },
      mouthOpen: 0,
      speed: 0.15
    };
    
    // Ghosts
    this.ghosts = [
      { x: 13, y: 11, color: 0xff0000, name: 'Blinky', targetX: 0, targetY: 0, mode: 'chase', startX: 13, startY: 11 },
      { x: 14, y: 11, color: 0xffb8ff, name: 'Pinky', targetX: 0, targetY: 0, mode: 'chase', startX: 14, startY: 11 },
      { x: 13, y: 14, color: 0x00ffff, name: 'Inky', targetX: 0, targetY: 0, mode: 'scatter', startX: 13, startY: 14 },
      { x: 14, y: 14, color: 0xffb852, name: 'Clyde', targetX: 0, targetY: 0, mode: 'scatter', startX: 14, startY: 14 }
    ];
    
    this.ghostSpeed = 0.1;
    this.frightenedTimer = 0;
    
    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    
    // UI
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontSize: '20px',
      fill: '#ffff00',
      fontFamily: 'monospace'
    });
    
    this.livesText = this.add.text(16, 45, 'Lives: 3', {
      fontSize: '16px',
      fill: '#ff0000',
      fontFamily: 'monospace'
    });
    
    // Graphics
    this.graphics = this.add.graphics();
    
    // Game timers
    this.modeTimer = 0;
    this.modeDuration = 7000;
  }

  createMaze() {
    // Simplified Pac-Man maze (1 = wall, 0 = path)
    const maze = Array(this.gridHeight).fill().map(() => Array(this.gridWidth).fill(0));
    
    // Outer walls
    for (let x = 0; x < this.gridWidth; x++) {
      maze[0][x] = 1;
      maze[this.gridHeight - 1][x] = 1;
    }
    for (let y = 0; y < this.gridHeight; y++) {
      maze[y][0] = 1;
      maze[y][this.gridWidth - 1] = 1;
    }
    
    // Internal walls - create a simple pattern
    for (let y = 3; y < this.gridHeight - 3; y += 4) {
      for (let x = 3; x < this.gridWidth - 3; x += 6) {
        if (Math.random() > 0.3) {
          maze[y][x] = 1;
          maze[y][x + 1] = 1;
          maze[y + 1][x] = 1;
        }
      }
    }
    
    // Ghost house
    for (let y = 10; y < 15; y++) {
      for (let x = 11; x < 17; x++) {
        if (y === 10 || y === 14 || x === 11 || x === 16) {
          maze[y][x] = 1;
        }
      }
    }
    
    return maze;
  }

  placeDots() {
    for (let y = 1; y < this.gridHeight - 1; y++) {
      for (let x = 1; x < this.gridWidth - 1; x++) {
        if (this.maze[y][x] === 0) {
          // Don't place dots near Pac-Man start or ghost house
          if (Math.abs(x - 14) < 2 && Math.abs(y - 23) < 2) continue;
          if (x >= 11 && x <= 16 && y >= 10 && y <= 14) continue;
          
          // Power pellets in corners
          if ((x === 2 || x === this.gridWidth - 3) && (y === 2 || y === this.gridHeight - 3)) {
            this.powerPellets.push({ x, y });
          } else {
            this.dots.push({ x, y });
          }
        }
      }
    }
  }

  update(time, delta) {
    if (this.isGameOver) return;
    
    this.modeTimer += delta;
    if (this.modeTimer > this.modeDuration) {
      this.modeTimer = 0;
      this.toggleGhostMode();
    }
    
    // Handle frightened mode
    if (this.frightenedTimer > 0) {
      this.frightenedTimer -= delta;
      if (this.frightenedTimer <= 0) {
        this.powerPelletActive = false;
      }
    }
    
    // Input
    if (this.cursors.left.isDown) {
      this.pacman.nextDirection = { x: -1, y: 0 };
    } else if (this.cursors.right.isDown) {
      this.pacman.nextDirection = { x: 1, y: 0 };
    } else if (this.cursors.up.isDown) {
      this.pacman.nextDirection = { x: 0, y: -1 };
    } else if (this.cursors.down.isDown) {
      this.pacman.nextDirection = { x: 0, y: 1 };
    }
    
    // Move Pac-Man
    this.movePacMan();
    
    // Move ghosts
    this.ghosts.forEach(ghost => this.moveGhost(ghost));
    
    // Check collisions
    this.checkCollisions();
    
    // Mouth animation
    this.pacman.mouthOpen = (time / 100) % Math.PI;
    
    // Render
    this.render();
  }

  movePacMan() {
    const nextX = Math.round(this.pacman.x + this.pacman.nextDirection.x * this.pacman.speed);
    const nextY = Math.round(this.pacman.y + this.pacman.nextDirection.y * this.pacman.speed);
    
    if (this.isValidMove(nextX, nextY)) {
      this.pacman.direction = { ...this.pacman.nextDirection };
    }
    
    const moveX = this.pacman.x + this.pacman.direction.x * this.pacman.speed;
    const moveY = this.pacman.y + this.pacman.direction.y * this.pacman.speed;
    
    if (this.isValidMove(Math.round(moveX), Math.round(moveY))) {
      this.pacman.x = moveX;
      this.pacman.y = moveY;
    }
    
    // Wrap around
    if (this.pacman.x < 0) this.pacman.x = this.gridWidth - 1;
    if (this.pacman.x >= this.gridWidth) this.pacman.x = 0;
  }

  moveGhost(ghost) {
    const gridX = Math.round(ghost.x);
    const gridY = Math.round(ghost.y);
    
    // If at grid position, choose new direction
    if (Math.abs(ghost.x - gridX) < 0.01 && Math.abs(ghost.y - gridY) < 0.01) {
      ghost.x = gridX;
      ghost.y = gridY;
      
      if (this.powerPelletActive) {
        // Frightened mode - random direction
        const dirs = [{ x: -1, y: 0 }, { x: 1, y: 0 }, { x: 0, y: -1 }, { x: 0, y: 1 }];
        const validDirs = dirs.filter(dir => 
          this.isValidMove(gridX + dir.x, gridY + dir.y)
        );
        if (validDirs.length > 0) {
          const dir = validDirs[Math.floor(Math.random() * validDirs.length)];
          ghost.direction = dir;
        }
      } else {
        // Chase or scatter mode
        this.updateGhostTarget(ghost);
        ghost.direction = this.getGhostDirection(ghost);
      }
    }
    
    const speed = this.powerPelletActive ? this.ghostSpeed * 0.5 : this.ghostSpeed;
    if (ghost.direction) {
      ghost.x += ghost.direction.x * speed;
      ghost.y += ghost.direction.y * speed;
    }
  }

  updateGhostTarget(ghost) {
    if (ghost.mode === 'chase') {
      // Simple chase - target Pac-Man
      ghost.targetX = Math.round(this.pacman.x);
      ghost.targetY = Math.round(this.pacman.y);
    } else {
      // Scatter - target corners
      switch (ghost.name) {
        case 'Blinky': ghost.targetX = this.gridWidth - 2; ghost.targetY = 1; break;
        case 'Pinky': ghost.targetX = 1; ghost.targetY = 1; break;
        case 'Inky': ghost.targetX = this.gridWidth - 2; ghost.targetY = this.gridHeight - 2; break;
        case 'Clyde': ghost.targetX = 1; ghost.targetY = this.gridHeight - 2; break;
      }
    }
  }

  getGhostDirection(ghost) {
    const x = Math.round(ghost.x);
    const y = Math.round(ghost.y);
    const dirs = [
      { x: -1, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: -1 },
      { x: 0, y: 1 }
    ];
    
    let bestDir = null;
    let bestDist = Infinity;
    
    for (const dir of dirs) {
      const newX = x + dir.x;
      const newY = y + dir.y;
      
      if (this.isValidMove(newX, newY)) {
        const dist = Math.abs(newX - ghost.targetX) + Math.abs(newY - ghost.targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestDir = dir;
        }
      }
    }
    
    return bestDir || { x: 0, y: 0 };
  }

  toggleGhostMode() {
    this.ghosts.forEach(ghost => {
      ghost.mode = ghost.mode === 'chase' ? 'scatter' : 'chase';
    });
  }

  isValidMove(x, y) {
    x = Math.round(x);
    y = Math.round(y);
    
    if (x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) {
      return false;
    }
    
    return this.maze[y][x] === 0;
  }

  checkCollisions() {
    const px = Math.round(this.pacman.x);
    const py = Math.round(this.pacman.y);
    
    // Dots
    for (let i = this.dots.length - 1; i >= 0; i--) {
      const dot = this.dots[i];
      if (dot.x === px && dot.y === py) {
        this.dots.splice(i, 1);
        this.score += 10;
        this.updateUI();
      }
    }
    
    // Power pellets
    for (let i = this.powerPellets.length - 1; i >= 0; i--) {
      const pellet = this.powerPellets[i];
      if (pellet.x === px && pellet.y === py) {
        this.powerPellets.splice(i, 1);
        this.score += 50;
        this.powerPelletActive = true;
        this.frightenedTimer = 7000;
        this.updateUI();
      }
    }
    
    // Ghosts
    this.ghosts.forEach(ghost => {
      const gx = Math.round(ghost.x);
      const gy = Math.round(ghost.y);
      
      if (gx === px && gy === py) {
        if (this.powerPelletActive) {
          // Eat ghost
          ghost.x = ghost.startX;
          ghost.y = ghost.startY;
          this.score += 200;
          this.updateUI();
        } else {
          // Lose life
          this.loseLife();
        }
      }
    });
    
    // Check win
    if (this.dots.length === 0 && this.powerPellets.length === 0) {
      this.win();
    }
  }

  loseLife() {
    this.lives--;
    this.updateUI();
    
    if (this.lives <= 0) {
      this.gameOver();
    } else {
      // Reset positions
      this.pacman.x = 14;
      this.pacman.y = 23;
      this.pacman.direction = { x: 0, y: 0 };
      this.pacman.nextDirection = { x: 0, y: 0 };
      
      this.ghosts.forEach(ghost => {
        ghost.x = ghost.startX;
        ghost.y = ghost.startY;
      });
    }
  }

  render() {
    this.graphics.clear();
    
    // Draw maze
    this.graphics.lineStyle(2, 0x0000ff);
    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        if (this.maze[y][x] === 1) {
          const px = this.offsetX + x * this.tileSize;
          const py = this.offsetY + y * this.tileSize;
          this.graphics.strokeRect(px, py, this.tileSize, this.tileSize);
        }
      }
    }
    
    // Draw dots
    this.graphics.fillStyle(0xffb897);
    this.dots.forEach(dot => {
      const px = this.offsetX + dot.x * this.tileSize + this.tileSize / 2;
      const py = this.offsetY + dot.y * this.tileSize + this.tileSize / 2;
      this.graphics.fillCircle(px, py, 2);
    });
    
    // Draw power pellets
    this.graphics.fillStyle(0xffffff);
    this.powerPellets.forEach(pellet => {
      const px = this.offsetX + pellet.x * this.tileSize + this.tileSize / 2;
      const py = this.offsetY + pellet.y * this.tileSize + this.tileSize / 2;
      if (Math.floor(Date.now() / 200) % 2) {
        this.graphics.fillCircle(px, py, 5);
      }
    });
    
    // Draw Pac-Man
    const pacX = this.offsetX + this.pacman.x * this.tileSize + this.tileSize / 2;
    const pacY = this.offsetY + this.pacman.y * this.tileSize + this.tileSize / 2;
    
    const angle = Math.atan2(this.pacman.direction.y, this.pacman.direction.x);
    const mouthAngle = Math.abs(Math.sin(this.pacman.mouthOpen)) * 0.5;
    
    this.graphics.fillStyle(0xffff00);
    this.graphics.slice(pacX, pacY, 8, angle - mouthAngle, angle + Math.PI * 2 - mouthAngle, false);
    this.graphics.fillPath();
    
    // Draw ghosts
    this.ghosts.forEach(ghost => {
      const gx = this.offsetX + ghost.x * this.tileSize + this.tileSize / 2;
      const gy = this.offsetY + ghost.y * this.tileSize + this.tileSize / 2;
      
      const color = this.powerPelletActive ? 0x0000ff : ghost.color;
      this.graphics.fillStyle(color);
      this.graphics.fillCircle(gx, gy, 8);
      
      // Eyes
      this.graphics.fillStyle(0xffffff);
      this.graphics.fillCircle(gx - 3, gy - 2, 2);
      this.graphics.fillCircle(gx + 3, gy - 2, 2);
      this.graphics.fillStyle(0x000000);
      this.graphics.fillCircle(gx - 3, gy - 2, 1);
      this.graphics.fillCircle(gx + 3, gy - 2, 1);
    });
  }

  updateUI() {
    this.scoreText.setText('Score: ' + this.score);
    this.livesText.setText('Lives: ' + this.lives);
  }

  win() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    
    this.add.text(400, 300, 'YOU WIN!', {
      fontSize: '64px',
      fill: '#ffff00',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.add.text(400, 370, 'Final Score: ' + this.score, {
      fontSize: '24px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.gameInstance.socket.emit('game-over', {
      gameType: 'pacman',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('pacman', this.score);
  }

  gameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    
    this.add.text(400, 300, 'GAME OVER', {
      fontSize: '64px',
      fill: '#ff0000',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.add.text(400, 370, 'Final Score: ' + this.score, {
      fontSize: '24px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.gameInstance.socket.emit('game-over', {
      gameType: 'pacman',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('pacman', this.score);
  }

  handleRemoteInput(data) {
    // Single player game
  }
}
