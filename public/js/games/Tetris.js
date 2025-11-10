class TetrisGame {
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
      scene: new TetrisScene(this)
    };

    this.game = new Phaser.Game(config);
  }

  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}

class TetrisScene extends Phaser.Scene {
  constructor(gameInstance) {
    super({ key: 'Tetris' });
    this.gameInstance = gameInstance;
  }

  create() {
    this.score = 0;
    this.level = 1;
    this.lines = 0;
    this.isGameOver = false;
    
    // Grid settings
    this.gridWidth = 10;
    this.gridHeight = 20;
    this.blockSize = 25;
    this.gridOffsetX = 250;
    this.gridOffsetY = 50;
    
    // Game grid
    this.grid = Array(this.gridHeight).fill().map(() => Array(this.gridWidth).fill(0));
    
    // Tetromino shapes
    this.shapes = {
      I: [[1,1,1,1]],
      O: [[1,1],[1,1]],
      T: [[0,1,0],[1,1,1]],
      S: [[0,1,1],[1,1,0]],
      Z: [[1,1,0],[0,1,1]],
      J: [[1,0,0],[1,1,1]],
      L: [[0,0,1],[1,1,1]]
    };
    
    this.colors = {
      I: 0x00ffff,
      O: 0xffff00,
      T: 0xff00ff,
      S: 0x00ff00,
      Z: 0xff0000,
      J: 0x0000ff,
      L: 0xff8800
    };
    
    // Graphics
    this.graphics = this.add.graphics();
    
    // Current piece
    this.currentPiece = null;
    this.currentX = 0;
    this.currentY = 0;
    this.currentRotation = 0;
    
    // Next piece
    this.nextPiece = null;
    this.spawnNewPiece();
    
    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.zKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.xKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    
    // Input cooldown
    this.lastMoveTime = 0;
    this.moveDelay = 100;
    this.lastRotateTime = 0;
    this.rotateDelay = 150;
    
    // UI
    this.scoreText = this.add.text(50, 100, 'Score: 0', {
      fontSize: '20px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    });
    
    this.levelText = this.add.text(50, 130, 'Level: 1', {
      fontSize: '16px',
      fill: '#00ffff',
      fontFamily: 'monospace'
    });
    
    this.linesText = this.add.text(50, 160, 'Lines: 0', {
      fontSize: '16px',
      fill: '#ffff00',
      fontFamily: 'monospace'
    });
    
    this.add.text(550, 100, 'Next:', {
      fontSize: '16px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    });
    
    this.add.text(50, 200, 'Controls:', {
      fontSize: '14px',
      fill: '#888888',
      fontFamily: 'monospace'
    });
    
    this.add.text(50, 220, '← → Move', {
      fontSize: '12px',
      fill: '#888888',
      fontFamily: 'monospace'
    });
    
    this.add.text(50, 240, '↓ Soft Drop', {
      fontSize: '12px',
      fill: '#888888',
      fontFamily: 'monospace'
    });
    
    this.add.text(50, 260, 'SPACE Hard Drop', {
      fontSize: '12px',
      fill: '#888888',
      fontFamily: 'monospace'
    });
    
    this.add.text(50, 280, 'Z/X Rotate', {
      fontSize: '12px',
      fill: '#888888',
      fontFamily: 'monospace'
    });
    
    // Draw grid border
    this.drawGridBorder();
    
    // Drop timer
    this.dropTimer = this.time.addEvent({
      delay: this.getDropDelay(),
      callback: this.dropPiece,
      callbackScope: this,
      loop: true
    });
  }

  spawnNewPiece() {
    if (this.nextPiece) {
      this.currentPiece = this.nextPiece;
    } else {
      const shapeKeys = Object.keys(this.shapes);
      this.currentPiece = shapeKeys[Math.floor(Math.random() * shapeKeys.length)];
    }
    
    const shapeKeys = Object.keys(this.shapes);
    this.nextPiece = shapeKeys[Math.floor(Math.random() * shapeKeys.length)];
    
    this.currentX = Math.floor(this.gridWidth / 2) - 1;
    this.currentY = 0;
    this.currentRotation = 0;
    
    // Check game over
    if (this.checkCollision(this.currentX, this.currentY, this.currentRotation)) {
      this.gameOver();
    }
  }

  getShape(piece, rotation) {
    const shape = this.shapes[piece];
    let rotated = shape;
    
    // Rotate shape
    for (let i = 0; i < rotation % 4; i++) {
      rotated = this.rotateMatrix(rotated);
    }
    
    return rotated;
  }

  rotateMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const rotated = Array(cols).fill().map(() => Array(rows).fill(0));
    
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        rotated[c][rows - 1 - r] = matrix[r][c];
      }
    }
    
    return rotated;
  }

  checkCollision(x, y, rotation) {
    const shape = this.getShape(this.currentPiece, rotation);
    
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const gridX = x + c;
          const gridY = y + r;
          
          if (gridX < 0 || gridX >= this.gridWidth || 
              gridY >= this.gridHeight ||
              (gridY >= 0 && this.grid[gridY][gridX])) {
            return true;
          }
        }
      }
    }
    
    return false;
  }

  lockPiece() {
    const shape = this.getShape(this.currentPiece, this.currentRotation);
    
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const gridY = this.currentY + r;
          const gridX = this.currentX + c;
          if (gridY >= 0) {
            this.grid[gridY][gridX] = this.currentPiece;
          }
        }
      }
    }
    
    // Check for completed lines
    this.clearLines();
    
    // Spawn new piece
    this.spawnNewPiece();
  }

  clearLines() {
    let linesCleared = 0;
    
    for (let r = this.gridHeight - 1; r >= 0; r--) {
      if (this.grid[r].every(cell => cell !== 0)) {
        this.grid.splice(r, 1);
        this.grid.unshift(Array(this.gridWidth).fill(0));
        linesCleared++;
        r++; // Check same row again
      }
    }
    
    if (linesCleared > 0) {
      this.lines += linesCleared;
      
      // Scoring: 40 * level for 1 line, 100 for 2, 300 for 3, 1200 for 4 (Tetris!)
      const lineScores = [0, 40, 100, 300, 1200];
      this.score += lineScores[linesCleared] * this.level;
      
      // Level up every 10 lines
      const newLevel = Math.floor(this.lines / 10) + 1;
      if (newLevel > this.level) {
        this.level = newLevel;
        this.dropTimer.delay = this.getDropDelay();
      }
      
      this.updateUI();
    }
  }

  dropPiece() {
    if (this.isGameOver) return;
    
    if (!this.checkCollision(this.currentX, this.currentY + 1, this.currentRotation)) {
      this.currentY++;
    } else {
      this.lockPiece();
    }
  }

  hardDrop() {
    let dropDistance = 0;
    while (!this.checkCollision(this.currentX, this.currentY + 1, this.currentRotation)) {
      this.currentY++;
      dropDistance++;
    }
    this.score += dropDistance * 2; // Bonus for hard drop
    this.lockPiece();
    this.updateUI();
  }

  update(time) {
    if (this.isGameOver) return;
    
    // Movement input
    if (time - this.lastMoveTime > this.moveDelay) {
      if (this.cursors.left.isDown) {
        if (!this.checkCollision(this.currentX - 1, this.currentY, this.currentRotation)) {
          this.currentX--;
        }
        this.lastMoveTime = time;
      } else if (this.cursors.right.isDown) {
        if (!this.checkCollision(this.currentX + 1, this.currentY, this.currentRotation)) {
          this.currentX++;
        }
        this.lastMoveTime = time;
      }
    }
    
    // Soft drop
    if (this.cursors.down.isDown) {
      if (time - this.lastMoveTime > 50) {
        if (!this.checkCollision(this.currentX, this.currentY + 1, this.currentRotation)) {
          this.currentY++;
          this.score += 1; // Bonus for soft drop
        }
        this.lastMoveTime = time;
      }
    }
    
    // Hard drop
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.hardDrop();
    }
    
    // Rotation
    if (time - this.lastRotateTime > this.rotateDelay) {
      if (Phaser.Input.Keyboard.JustDown(this.zKey)) {
        const newRotation = (this.currentRotation + 3) % 4;
        if (!this.checkCollision(this.currentX, this.currentY, newRotation)) {
          this.currentRotation = newRotation;
        }
        this.lastRotateTime = time;
      } else if (Phaser.Input.Keyboard.JustDown(this.xKey)) {
        const newRotation = (this.currentRotation + 1) % 4;
        if (!this.checkCollision(this.currentX, this.currentY, newRotation)) {
          this.currentRotation = newRotation;
        }
        this.lastRotateTime = time;
      }
    }
    
    this.render();
  }

  render() {
    this.graphics.clear();
    
    // Draw locked pieces
    for (let r = 0; r < this.gridHeight; r++) {
      for (let c = 0; c < this.gridWidth; c++) {
        if (this.grid[r][c]) {
          this.drawBlock(c, r, this.colors[this.grid[r][c]]);
        }
      }
    }
    
    // Draw current piece
    const shape = this.getShape(this.currentPiece, this.currentRotation);
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          this.drawBlock(this.currentX + c, this.currentY + r, this.colors[this.currentPiece]);
        }
      }
    }
    
    // Draw ghost piece (preview of where it will land)
    let ghostY = this.currentY;
    while (!this.checkCollision(this.currentX, ghostY + 1, this.currentRotation)) {
      ghostY++;
    }
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          this.drawBlock(this.currentX + c, ghostY + r, this.colors[this.currentPiece], 0.2);
        }
      }
    }
    
    // Draw next piece preview
    const nextShape = this.shapes[this.nextPiece];
    for (let r = 0; r < nextShape.length; r++) {
      for (let c = 0; c < nextShape[r].length; c++) {
        if (nextShape[r][c]) {
          const x = 550 + c * 20;
          const y = 130 + r * 20;
          this.graphics.fillStyle(this.colors[this.nextPiece]);
          this.graphics.fillRect(x, y, 18, 18);
        }
      }
    }
  }

  drawBlock(gridX, gridY, color, alpha = 1) {
    const x = this.gridOffsetX + gridX * this.blockSize;
    const y = this.gridOffsetY + gridY * this.blockSize;
    
    this.graphics.fillStyle(color, alpha);
    this.graphics.fillRect(x + 1, y + 1, this.blockSize - 2, this.blockSize - 2);
    
    if (alpha === 1) {
      // Add highlight
      this.graphics.fillStyle(0xffffff, 0.3);
      this.graphics.fillRect(x + 2, y + 2, this.blockSize - 10, this.blockSize - 10);
    }
  }

  drawGridBorder() {
    const x = this.gridOffsetX;
    const y = this.gridOffsetY;
    const w = this.gridWidth * this.blockSize;
    const h = this.gridHeight * this.blockSize;
    
    const border = this.add.graphics();
    border.lineStyle(3, 0xffffff);
    border.strokeRect(x, y, w, h);
  }

  updateUI() {
    this.scoreText.setText('Score: ' + this.score);
    this.levelText.setText('Level: ' + this.level);
    this.linesText.setText('Lines: ' + this.lines);
  }

  getDropDelay() {
    return Math.max(100, 1000 - (this.level - 1) * 100);
  }

  gameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    
    this.dropTimer.remove();
    
    this.add.text(400, 300, 'GAME OVER', {
      fontSize: '48px',
      fill: '#ff0000',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.add.text(400, 360, 'Final Score: ' + this.score, {
      fontSize: '20px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.gameInstance.socket.emit('game-over', {
      gameType: 'tetris',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('tetris', this.score);
  }

  handleRemoteInput(data) {
    // Tetris is single player, but could sync for competitive mode
  }
}
