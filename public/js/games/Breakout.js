class BreakoutGame {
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
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 0 },
          debug: false
        }
      },
      scene: new BreakoutScene(this)
    };

    this.game = new Phaser.Game(config);
  }

  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}

class BreakoutScene extends Phaser.Scene {
  constructor(gameInstance) {
    super({ key: 'Breakout' });
    this.gameInstance = gameInstance;
  }

  create() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;

    // Create paddle
    this.paddle = this.add.rectangle(400, 550, 100, 20, 0x00ff00);
    this.physics.add.existing(this.paddle);
    this.paddle.body.setCollideWorldBounds(true);
    this.paddle.body.setImmovable(true);

    // Create ball
    this.ball = this.add.circle(400, 500, 10, 0xffffff);
    this.physics.add.existing(this.ball);
    this.ball.body.setBounce(1, 1);
    this.ball.body.setCollideWorldBounds(true);
    this.ball.body.onWorldBounds = true;

    // Launch ball
    this.ball.body.setVelocity(200, -200);

    // Create bricks
    this.bricks = this.physics.add.group();
    this.createBricks();

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    
    // Mouse/touch input
    this.input.on('pointermove', (pointer) => {
      this.paddle.x = Phaser.Math.Clamp(pointer.x, 50, 750);
    });

    // Collisions
    this.physics.add.collider(this.ball, this.paddle, this.hitPaddle, null, this);
    this.physics.add.collider(this.ball, this.bricks, this.hitBrick, null, this);

    // Score text
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontSize: '20px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    });

    // Lives text
    this.livesText = this.add.text(16, 45, 'Lives: 3', {
      fontSize: '20px',
      fill: '#ff0000',
      fontFamily: 'monospace'
    });

    // Ball out of bounds
    this.physics.world.on('worldbounds', (body, up, down) => {
      if (body.gameObject === this.ball && down) {
        this.loseLife();
      }
    });
  }

  createBricks() {
    const colors = [0xff0000, 0xff6600, 0xffff00, 0x00ff00, 0x0000ff];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 10; col++) {
        const brick = this.add.rectangle(
          80 + col * 70,
          50 + row * 30,
          60,
          20,
          colors[row]
        );
        this.physics.add.existing(brick);
        brick.body.setImmovable(true);
        this.bricks.add(brick);
      }
    }
  }

  update() {
    if (this.isGameOver) return;

    // Keyboard paddle movement
    if (this.cursors.left.isDown) {
      this.paddle.x -= 8;
    } else if (this.cursors.right.isDown) {
      this.paddle.x += 8;
    }

    // Keep paddle in bounds
    this.paddle.x = Phaser.Math.Clamp(this.paddle.x, 50, 750);

    // Check win condition
    if (this.bricks.countActive() === 0) {
      this.win();
    }
  }

  hitPaddle(ball, paddle) {
    // Add spin based on where ball hits paddle
    const diff = ball.x - paddle.x;
    ball.body.setVelocityX(diff * 10);
  }

  hitBrick(ball, brick) {
    brick.destroy();
    this.score += 10;
    this.scoreText.setText('Score: ' + this.score);
  }

  loseLife() {
    this.lives--;
    this.livesText.setText('Lives: ' + this.lives);

    if (this.lives <= 0) {
      this.gameOver();
    } else {
      // Reset ball
      this.ball.x = 400;
      this.ball.y = 500;
      this.ball.body.setVelocity(200, -200);
    }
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
      gameType: 'breakout',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('breakout', this.score);
  }

  win() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    
    this.add.text(400, 300, 'YOU WIN!', {
      fontSize: '64px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.add.text(400, 370, 'Final Score: ' + this.score, {
      fontSize: '24px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.gameInstance.socket.emit('game-over', {
      gameType: 'breakout',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('breakout', this.score);
  }

  handleRemoteInput(data) {
    // Handle multiplayer input
  }
}
