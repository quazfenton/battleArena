class SpaceInvadersGame {
  constructor(container, socket, players, playerIndex, playerName) {
    this.container = container;
    this.socket = socket;
    this.players = players;
    this.playerIndex = playerIndex;
    this.playerName = playerName;
    this.score = 0;
    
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
      scene: new SpaceInvadersScene(this)
    };

    this.game = new Phaser.Game(config);
  }

  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}

class SpaceInvadersScene extends Phaser.Scene {
  constructor(gameInstance) {
    super({ key: 'SpaceInvaders' });
    this.gameInstance = gameInstance;
  }

  create() {
    this.score = 0;
    this.isGameOver = false;

    // Create player ship
    this.player = this.add.rectangle(400, 550, 40, 20, 0x00ff00);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);

    // Create bullets group
    this.bullets = this.physics.add.group();

    // Create aliens
    this.aliens = this.physics.add.group();
    this.createAliens();

    // Create alien bullets
    this.alienBullets = this.physics.add.group();

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Collisions
    this.physics.add.overlap(this.bullets, this.aliens, this.hitAlien, null, this);
    this.physics.add.overlap(this.player, this.alienBullets, this.hitPlayer, null, this);

    // Score text
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontSize: '20px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    });

    // Player name
    this.nameText = this.add.text(16, 45, this.gameInstance.playerName, {
      fontSize: '16px',
      fill: '#00ffff',
      fontFamily: 'monospace'
    });

    // Alien shooting timer
    this.alienShootTimer = this.time.addEvent({
      delay: 1000,
      callback: this.alienShoot,
      callbackScope: this,
      loop: true
    });

    // Move aliens
    this.alienDirection = 1;
    this.alienMoveTimer = this.time.addEvent({
      delay: 1000,
      callback: this.moveAliens,
      callbackScope: this,
      loop: true
    });
  }

  createAliens() {
    const colors = [0xff0000, 0xff00ff, 0xffff00];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        const alien = this.add.rectangle(
          100 + col * 80,
          50 + row * 50,
          30,
          30,
          colors[row % 3]
        );
        this.physics.add.existing(alien);
        this.aliens.add(alien);
      }
    }
  }

  moveAliens() {
    if (this.isGameOver) return;

    let moveDown = false;
    const aliens = this.aliens.getChildren();

    aliens.forEach(alien => {
      if ((this.alienDirection > 0 && alien.x > 750) ||
          (this.alienDirection < 0 && alien.x < 50)) {
        moveDown = true;
      }
    });

    if (moveDown) {
      this.alienDirection *= -1;
      aliens.forEach(alien => {
        alien.y += 20;
        if (alien.y > 500) {
          this.gameOver();
        }
      });
    }

    aliens.forEach(alien => {
      alien.x += this.alienDirection * 10;
    });
  }

  alienShoot() {
    if (this.isGameOver) return;

    const aliens = this.aliens.getChildren();
    if (aliens.length > 0) {
      const alien = Phaser.Utils.Array.GetRandom(aliens);
      const bullet = this.add.rectangle(alien.x, alien.y, 4, 10, 0xff0000);
      this.physics.add.existing(bullet);
      bullet.body.velocity.y = 200;
      this.alienBullets.add(bullet);
    }
  }

  update() {
    if (this.isGameOver) return;

    // Player movement
    if (this.cursors.left.isDown) {
      this.player.x -= 5;
    } else if (this.cursors.right.isDown) {
      this.player.x += 5;
    }

    // Shooting
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.shoot();
    }

    // Clean up bullets
    this.bullets.children.entries.forEach(bullet => {
      if (bullet.y < 0) bullet.destroy();
    });

    this.alienBullets.children.entries.forEach(bullet => {
      if (bullet.y > 600) bullet.destroy();
    });

    // Check win condition
    if (this.aliens.countActive() === 0) {
      this.win();
    }
  }

  shoot() {
    const bullet = this.add.rectangle(this.player.x, this.player.y - 15, 4, 10, 0x00ff00);
    this.physics.add.existing(bullet);
    bullet.body.velocity.y = -400;
    this.bullets.add(bullet);
  }

  hitAlien(bullet, alien) {
    bullet.destroy();
    alien.destroy();
    this.score += 10;
    this.scoreText.setText('Score: ' + this.score);
  }

  hitPlayer(player, bullet) {
    bullet.destroy();
    this.gameOver();
  }

  gameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    
    this.add.text(400, 300, 'GAME OVER', {
      fontSize: '64px',
      fill: '#ff0000',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.gameInstance.socket.emit('game-over', {
      gameType: 'space-invaders',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('space-invaders', this.score);
  }

  win() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    
    this.add.text(400, 300, 'YOU WIN!', {
      fontSize: '64px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.gameInstance.socket.emit('game-over', {
      gameType: 'space-invaders',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('space-invaders', this.score);
  }

  handleRemoteInput(data) {
    // Handle multiplayer input from other players
  }
}
