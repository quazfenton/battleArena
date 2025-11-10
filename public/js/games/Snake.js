class SnakeGame {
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
      scene: new SnakeScene(this)
    };

    this.game = new Phaser.Game(config);
  }

  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}

class SnakeScene extends Phaser.Scene {
  constructor(gameInstance) {
    super({ key: 'Snake' });
    this.gameInstance = gameInstance;
  }

  create() {
    this.gridSize = 20;
    this.score = 0;
    this.isGameOver = false;

    // Snake
    this.snake = [];
    this.direction = { x: 1, y: 0 };
    this.newDirection = { x: 1, y: 0 };
    
    // Initialize snake
    for (let i = 3; i >= 0; i--) {
      this.snake.push({ x: 10 - i, y: 10 });
    }

    // Food
    this.food = null;
    this.spawnFood();

    // Graphics
    this.graphics = this.add.graphics();

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();

    // Score text
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontSize: '20px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    });

    // Game loop
    this.moveTimer = this.time.addEvent({
      delay: 150,
      callback: this.moveSnake,
      callbackScope: this,
      loop: true
    });
  }

  spawnFood() {
    const x = Phaser.Math.Between(0, 39);
    const y = Phaser.Math.Between(0, 29);
    
    // Check if food spawns on snake
    const onSnake = this.snake.some(segment => segment.x === x && segment.y === y);
    if (onSnake) {
      this.spawnFood();
      return;
    }
    
    this.food = { x, y };
  }

  update() {
    if (this.isGameOver) return;

    // Update direction based on input
    if (this.cursors.left.isDown && this.direction.x === 0) {
      this.newDirection = { x: -1, y: 0 };
    } else if (this.cursors.right.isDown && this.direction.x === 0) {
      this.newDirection = { x: 1, y: 0 };
    } else if (this.cursors.up.isDown && this.direction.y === 0) {
      this.newDirection = { x: 0, y: -1 };
    } else if (this.cursors.down.isDown && this.direction.y === 0) {
      this.newDirection = { x: 0, y: 1 };
    }

    this.render();
  }

  moveSnake() {
    if (this.isGameOver) return;

    // Update direction
    this.direction = { ...this.newDirection };

    // Calculate new head position
    const head = this.snake[0];
    const newHead = {
      x: head.x + this.direction.x,
      y: head.y + this.direction.y
    };

    // Check wall collision
    if (newHead.x < 0 || newHead.x >= 40 || newHead.y < 0 || newHead.y >= 30) {
      this.gameOver();
      return;
    }

    // Check self collision
    const selfCollision = this.snake.some(segment => 
      segment.x === newHead.x && segment.y === newHead.y
    );
    if (selfCollision) {
      this.gameOver();
      return;
    }

    // Add new head
    this.snake.unshift(newHead);

    // Check food collision
    if (newHead.x === this.food.x && newHead.y === this.food.y) {
      this.score += 10;
      this.scoreText.setText('Score: ' + this.score);
      this.spawnFood();
    } else {
      // Remove tail if no food eaten
      this.snake.pop();
    }
  }

  render() {
    this.graphics.clear();

    // Draw snake
    this.graphics.fillStyle(0x00ff00);
    this.snake.forEach((segment, index) => {
      const color = index === 0 ? 0x00ff00 : 0x00aa00;
      this.graphics.fillStyle(color);
      this.graphics.fillRect(
        segment.x * this.gridSize,
        segment.y * this.gridSize,
        this.gridSize - 2,
        this.gridSize - 2
      );
    });

    // Draw food
    this.graphics.fillStyle(0xff0000);
    this.graphics.fillCircle(
      this.food.x * this.gridSize + this.gridSize / 2,
      this.food.y * this.gridSize + this.gridSize / 2,
      this.gridSize / 2
    );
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
      gameType: 'snake',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('snake', this.score);
  }

  handleRemoteInput(data) {
    // Handle multiplayer input
  }
}
