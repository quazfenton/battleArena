class AsteroidsGame {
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
      scene: new AsteroidsScene(this)
    };

    this.game = new Phaser.Game(config);
  }

  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}

class AsteroidsScene extends Phaser.Scene {
  constructor(gameInstance) {
    super({ key: 'Asteroids' });
    this.gameInstance = gameInstance;
  }

  create() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.isInvulnerable = false;
    
    // Ship
    this.ship = this.createShip();
    this.shipThrust = false;
    
    // Bullets
    this.bullets = [];
    this.maxBullets = 4;
    
    // Asteroids
    this.asteroids = [];
    this.spawnAsteroids(4);
    
    // UFO
    this.ufo = null;
    this.ufoTimer = this.time.addEvent({
      delay: 20000,
      callback: this.spawnUFO,
      callbackScope: this,
      loop: true
    });
    
    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    
    // UI
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontSize: '20px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    });
    
    this.livesText = this.add.text(16, 45, 'Lives: 3', {
      fontSize: '16px',
      fill: '#ff0000',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 75, 'Controls:', {
      fontSize: '14px',
      fill: '#888888',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 95, '← → Rotate', {
      fontSize: '12px',
      fill: '#888888',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 115, '↑ Thrust', {
      fontSize: '12px',
      fill: '#888888',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 135, 'SPACE Shoot', {
      fontSize: '12px',
      fill: '#888888',
      fontFamily: 'monospace'
    });
    
    // Wave complete check
    this.waveCheckTimer = this.time.addEvent({
      delay: 1000,
      callback: this.checkWaveComplete,
      callbackScope: this,
      loop: true
    });
  }

  createShip() {
    const ship = this.add.graphics();
    ship.x = 400;
    ship.y = 300;
    ship.angle = 0;
    ship.velocityX = 0;
    ship.velocityY = 0;
    ship.rotation = -Math.PI / 2;
    return ship;
  }

  spawnAsteroids(count) {
    for (let i = 0; i < count; i++) {
      let x, y;
      // Spawn away from center
      do {
        x = Math.random() * 800;
        y = Math.random() * 600;
      } while (Phaser.Math.Distance.Between(x, y, 400, 300) < 150);
      
      this.asteroids.push({
        x: x,
        y: y,
        size: 3,
        velocityX: (Math.random() - 0.5) * 2,
        velocityY: (Math.random() - 0.5) * 2,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.1
      });
    }
  }

  spawnUFO() {
    if (this.ufo || this.isGameOver) return;
    
    const side = Math.random() > 0.5 ? 1 : -1;
    this.ufo = {
      x: side > 0 ? 0 : 800,
      y: Math.random() * 600,
      velocityX: side * 2,
      velocityY: (Math.random() - 0.5) * 1,
      size: 30,
      shootTimer: 0
    };
  }

  update(time, delta) {
    if (this.isGameOver) return;
    
    // Ship rotation
    if (this.cursors.left.isDown) {
      this.ship.rotation -= 0.1;
    } else if (this.cursors.right.isDown) {
      this.ship.rotation += 0.1;
    }
    
    // Ship thrust
    if (this.cursors.up.isDown) {
      this.shipThrust = true;
      const thrust = 0.2;
      this.ship.velocityX += Math.cos(this.ship.rotation) * thrust;
      this.ship.velocityY += Math.sin(this.ship.rotation) * thrust;
      
      // Limit max speed
      const speed = Math.sqrt(this.ship.velocityX ** 2 + this.ship.velocityY ** 2);
      if (speed > 5) {
        this.ship.velocityX = (this.ship.velocityX / speed) * 5;
        this.ship.velocityY = (this.ship.velocityY / speed) * 5;
      }
    } else {
      this.shipThrust = false;
    }
    
    // Ship friction
    this.ship.velocityX *= 0.99;
    this.ship.velocityY *= 0.99;
    
    // Move ship
    this.ship.x += this.ship.velocityX;
    this.ship.y += this.ship.velocityY;
    
    // Wrap ship around screen
    this.wrapPosition(this.ship);
    
    // Shooting
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.shoot();
    }
    
    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      bullet.x += bullet.velocityX;
      bullet.y += bullet.velocityY;
      bullet.life--;
      
      this.wrapPosition(bullet);
      
      if (bullet.life <= 0) {
        this.bullets.splice(i, 1);
      }
    }
    
    // Update asteroids
    this.asteroids.forEach(asteroid => {
      asteroid.x += asteroid.velocityX;
      asteroid.y += asteroid.velocityY;
      asteroid.rotation += asteroid.rotationSpeed;
      this.wrapPosition(asteroid);
    });
    
    // Update UFO
    if (this.ufo) {
      this.ufo.x += this.ufo.velocityX;
      this.ufo.y += this.ufo.velocityY;
      
      // UFO shooting
      this.ufo.shootTimer++;
      if (this.ufo.shootTimer > 100) {
        this.ufoShoot();
        this.ufo.shootTimer = 0;
      }
      
      // Remove UFO if off screen
      if (this.ufo.x < -50 || this.ufo.x > 850) {
        this.ufo = null;
      }
    }
    
    // Collision detection
    this.checkCollisions();
    
    // Render
    this.render();
  }

  shoot() {
    if (this.bullets.length >= this.maxBullets) return;
    
    const bullet = {
      x: this.ship.x + Math.cos(this.ship.rotation) * 15,
      y: this.ship.y + Math.sin(this.ship.rotation) * 15,
      velocityX: Math.cos(this.ship.rotation) * 8,
      velocityY: Math.sin(this.ship.rotation) * 8,
      life: 60
    };
    
    this.bullets.push(bullet);
  }

  ufoShoot() {
    if (!this.ufo) return;
    
    // Aim towards ship (with some inaccuracy)
    const angle = Math.atan2(this.ship.y - this.ufo.y, this.ship.x - this.ufo.x);
    const inaccuracy = (Math.random() - 0.5) * 0.5;
    
    const bullet = {
      x: this.ufo.x,
      y: this.ufo.y,
      velocityX: Math.cos(angle + inaccuracy) * 5,
      velocityY: Math.sin(angle + inaccuracy) * 5,
      life: 120,
      isUFO: true
    };
    
    this.bullets.push(bullet);
  }

  checkCollisions() {
    // Bullet vs Asteroid
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      
      for (let j = this.asteroids.length - 1; j >= 0; j--) {
        const asteroid = this.asteroids[j];
        const radius = asteroid.size * 10;
        
        if (Phaser.Math.Distance.Between(bullet.x, bullet.y, asteroid.x, asteroid.y) < radius) {
          // Destroy bullet and asteroid
          this.bullets.splice(i, 1);
          this.asteroids.splice(j, 1);
          
          // Score
          this.score += (4 - asteroid.size) * 10;
          this.updateUI();
          
          // Split asteroid
          if (asteroid.size > 1) {
            for (let k = 0; k < 2; k++) {
              this.asteroids.push({
                x: asteroid.x,
                y: asteroid.y,
                size: asteroid.size - 1,
                velocityX: (Math.random() - 0.5) * 3,
                velocityY: (Math.random() - 0.5) * 3,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.1
              });
            }
          }
          
          break;
        }
      }
    }
    
    // Bullet vs UFO
    if (this.ufo) {
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const bullet = this.bullets[i];
        if (bullet.isUFO) continue;
        
        if (Phaser.Math.Distance.Between(bullet.x, bullet.y, this.ufo.x, this.ufo.y) < 15) {
          this.bullets.splice(i, 1);
          this.ufo = null;
          this.score += 100;
          this.updateUI();
          break;
        }
      }
    }
    
    // Ship vs Asteroid
    if (!this.isInvulnerable) {
      for (let asteroid of this.asteroids) {
        const radius = asteroid.size * 10;
        if (Phaser.Math.Distance.Between(this.ship.x, this.ship.y, asteroid.x, asteroid.y) < radius + 10) {
          this.loseLife();
          break;
        }
      }
      
      // Ship vs UFO bullets
      for (let bullet of this.bullets) {
        if (bullet.isUFO) {
          if (Phaser.Math.Distance.Between(this.ship.x, this.ship.y, bullet.x, bullet.y) < 10) {
            this.loseLife();
            break;
          }
        }
      }
    }
  }

  loseLife() {
    this.lives--;
    this.updateUI();
    
    if (this.lives <= 0) {
      this.gameOver();
    } else {
      // Reset ship
      this.ship.x = 400;
      this.ship.y = 300;
      this.ship.velocityX = 0;
      this.ship.velocityY = 0;
      this.ship.rotation = -Math.PI / 2;
      
      // Invulnerability
      this.isInvulnerable = true;
      this.time.delayedCall(3000, () => {
        this.isInvulnerable = false;
      });
    }
  }

  checkWaveComplete() {
    if (this.asteroids.length === 0 && !this.isGameOver) {
      // Spawn more asteroids
      this.spawnAsteroids(4);
      this.score += 50; // Wave bonus
      this.updateUI();
    }
  }

  render() {
    const graphics = this.add.graphics();
    graphics.clear();
    
    // Draw ship
    graphics.lineStyle(2, this.isInvulnerable && Math.floor(Date.now() / 100) % 2 ? 0xff0000 : 0x00ff00);
    graphics.beginPath();
    graphics.moveTo(
      this.ship.x + Math.cos(this.ship.rotation) * 15,
      this.ship.y + Math.sin(this.ship.rotation) * 15
    );
    graphics.lineTo(
      this.ship.x + Math.cos(this.ship.rotation + 2.5) * 10,
      this.ship.y + Math.sin(this.ship.rotation + 2.5) * 10
    );
    graphics.lineTo(
      this.ship.x + Math.cos(this.ship.rotation + Math.PI) * 7,
      this.ship.y + Math.sin(this.ship.rotation + Math.PI) * 7
    );
    graphics.lineTo(
      this.ship.x + Math.cos(this.ship.rotation - 2.5) * 10,
      this.ship.y + Math.sin(this.ship.rotation - 2.5) * 10
    );
    graphics.closePath();
    graphics.strokePath();
    
    // Draw thrust
    if (this.shipThrust && Math.floor(Date.now() / 50) % 2) {
      graphics.lineStyle(2, 0xff8800);
      graphics.beginPath();
      graphics.moveTo(
        this.ship.x + Math.cos(this.ship.rotation + Math.PI) * 7,
        this.ship.y + Math.sin(this.ship.rotation + Math.PI) * 7
      );
      graphics.lineTo(
        this.ship.x + Math.cos(this.ship.rotation + Math.PI) * 15,
        this.ship.y + Math.sin(this.ship.rotation + Math.PI) * 15
      );
      graphics.strokePath();
    }
    
    // Draw asteroids
    graphics.lineStyle(2, 0xffffff);
    this.asteroids.forEach(asteroid => {
      const radius = asteroid.size * 10;
      const points = 8;
      graphics.beginPath();
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2 + asteroid.rotation;
        const r = radius + Math.sin(i * 3) * radius * 0.3;
        const x = asteroid.x + Math.cos(angle) * r;
        const y = asteroid.y + Math.sin(angle) * r;
        if (i === 0) {
          graphics.moveTo(x, y);
        } else {
          graphics.lineTo(x, y);
        }
      }
      graphics.closePath();
      graphics.strokePath();
    });
    
    // Draw bullets
    graphics.fillStyle(0xffffff);
    this.bullets.forEach(bullet => {
      if (bullet.isUFO) {
        graphics.fillStyle(0xff0000);
      } else {
        graphics.fillStyle(0xffffff);
      }
      graphics.fillCircle(bullet.x, bullet.y, 2);
    });
    
    // Draw UFO
    if (this.ufo) {
      graphics.lineStyle(2, 0xff00ff);
      graphics.beginPath();
      graphics.moveTo(this.ufo.x - 15, this.ufo.y);
      graphics.lineTo(this.ufo.x - 10, this.ufo.y - 8);
      graphics.lineTo(this.ufo.x + 10, this.ufo.y - 8);
      graphics.lineTo(this.ufo.x + 15, this.ufo.y);
      graphics.lineTo(this.ufo.x + 10, this.ufo.y + 8);
      graphics.lineTo(this.ufo.x - 10, this.ufo.y + 8);
      graphics.closePath();
      graphics.strokePath();
    }
    
    // Clean up old graphics
    this.time.delayedCall(50, () => graphics.destroy());
  }

  wrapPosition(obj) {
    if (obj.x < 0) obj.x = 800;
    if (obj.x > 800) obj.x = 0;
    if (obj.y < 0) obj.y = 600;
    if (obj.y > 600) obj.y = 0;
  }

  updateUI() {
    this.scoreText.setText('Score: ' + this.score);
    this.livesText.setText('Lives: ' + this.lives);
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
      gameType: 'asteroids',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('asteroids', this.score);
  }

  handleRemoteInput(data) {
    // Single player game
  }
}
