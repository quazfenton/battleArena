class PongGame {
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
      scene: new PongScene(this)
    };

    this.game = new Phaser.Game(config);
  }

  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}

class PongScene extends Phaser.Scene {
  constructor(gameInstance) {
    super({ key: 'Pong' });
    this.gameInstance = gameInstance;
  }

  create() {
    this.scores = [0, 0];
    this.isGameOver = false;

    // Create paddles
    this.paddle1 = this.add.rectangle(50, 300, 15, 100, 0x00ff00);
    this.physics.add.existing(this.paddle1);
    this.paddle1.body.setCollideWorldBounds(true);
    this.paddle1.body.setImmovable(true);

    this.paddle2 = this.add.rectangle(750, 300, 15, 100, 0xff00ff);
    this.physics.add.existing(this.paddle2);
    this.paddle2.body.setCollideWorldBounds(true);
    this.paddle2.body.setImmovable(true);

    // Create ball
    this.ball = this.add.circle(400, 300, 10, 0xffffff);
    this.physics.add.existing(this.ball);
    this.ball.body.setBounce(1, 1);
    this.ball.body.setCollideWorldBounds(true);
    this.ball.body.onWorldBounds = true;
    
    // Launch ball
    this.resetBall();

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.sKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);

    // Collisions
    this.physics.add.collider(this.ball, this.paddle1);
    this.physics.add.collider(this.ball, this.paddle2);

    // Score text
    this.scoreText = this.add.text(400, 30, '0 - 0', {
      fontSize: '32px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    // Player names
    this.add.text(100, 30, this.gameInstance.players[0].name, {
      fontSize: '16px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.add.text(700, 30, this.gameInstance.players[1].name, {
      fontSize: '16px',
      fill: '#ff00ff',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    // Center line
    const graphics = this.add.graphics();
    graphics.lineStyle(2, 0xffffff, 0.5);
    for (let y = 0; y < 600; y += 20) {
      graphics.lineBetween(400, y, 400, y + 10);
    }

    // Ball out of bounds
    this.physics.world.on('worldbounds', (body) => {
      if (body.gameObject === this.ball) {
        if (this.ball.x < 400) {
          this.scores[1]++;
        } else {
          this.scores[0]++;
        }
        this.updateScore();
        this.resetBall();
      }
    });
  }

  resetBall() {
    this.ball.x = 400;
    this.ball.y = 300;
    const angle = Phaser.Math.Between(-45, 45);
    const direction = Math.random() < 0.5 ? 1 : -1;
    this.physics.velocityFromAngle(angle + (direction > 0 ? 0 : 180), 300, this.ball.body.velocity);
  }

  updateScore() {
    this.scoreText.setText(`${this.scores[0]} - ${this.scores[1]}`);
    
    // Check win condition
    if (this.scores[0] >= 5 || this.scores[1] >= 5) {
      this.gameOver();
    }
  }

  update() {
    if (this.isGameOver) return;

    // Control based on player index
    if (this.gameInstance.playerIndex === 0) {
      // Player 1 controls left paddle
      if (this.wKey.isDown) {
        this.paddle1.y -= 5;
        this.sendInput({ paddle: 1, direction: 'up' });
      } else if (this.sKey.isDown) {
        this.paddle1.y += 5;
        this.sendInput({ paddle: 1, direction: 'down' });
      }
    } else {
      // Player 2 controls right paddle
      if (this.cursors.up.isDown) {
        this.paddle2.y -= 5;
        this.sendInput({ paddle: 2, direction: 'up' });
      } else if (this.cursors.down.isDown) {
        this.paddle2.y += 5;
        this.sendInput({ paddle: 2, direction: 'down' });
      }
    }
  }

  sendInput(data) {
    this.gameInstance.socket.emit('game-input', data);
  }

  handleRemoteInput(data) {
    if (data.input.paddle === 1) {
      if (data.input.direction === 'up') {
        this.paddle1.y -= 5;
      } else if (data.input.direction === 'down') {
        this.paddle1.y += 5;
      }
    } else if (data.input.paddle === 2) {
      if (data.input.direction === 'up') {
        this.paddle2.y -= 5;
      } else if (data.input.direction === 'down') {
        this.paddle2.y += 5;
      }
    }
  }

  gameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    
    const winner = this.scores[0] > this.scores[1] ? 0 : 1;
    const winnerName = this.gameInstance.players[winner].name;
    
    this.add.text(400, 300, `${winnerName} WINS!`, {
      fontSize: '48px',
      fill: '#ffd700',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.gameInstance.socket.emit('game-over', {
      gameType: 'pong',
      playerName: this.gameInstance.playerName,
      score: this.scores[this.gameInstance.playerIndex],
      winner: winnerName
    });
  }
}
