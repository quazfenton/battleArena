class TankBattleGame {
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
      backgroundColor: '#2d4a2e',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 0 },
          debug: false
        }
      },
      scene: new TankBattleScene(this)
    };

    this.game = new Phaser.Game(config);
  }

  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}

class TankBattleScene extends Phaser.Scene {
  constructor(gameInstance) {
    super({ key: 'TankBattle' });
    this.gameInstance = gameInstance;
  }

  create() {
    this.score = 0;
    this.health = 100;
    this.isGameOver = false;
    
    // Player tanks
    this.tanks = [];
    const colors = [0x00ff00, 0xff0000, 0x0000ff, 0xffff00];
    
    this.gameInstance.players.forEach((player, index) => {
      const tank = {
        id: player.id,
        name: player.name,
        x: 200 + index * 200,
        y: 300,
        angle: 0,
        turretAngle: 0,
        health: 100,
        color: colors[index],
        velocityX: 0,
        velocityY: 0,
        isLocal: index === this.gameInstance.playerIndex
      };
      this.tanks.push(tank);
    });
    
    // Bullets
    this.bullets = [];
    
    // Obstacles
    this.obstacles = this.createObstacles();
    
    // Input
    if (this.tanks[this.gameInstance.playerIndex]) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.wKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.sKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.aKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.dKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    }
    
    // Graphics
    this.graphics = this.add.graphics();
    
    // UI
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontSize: '20px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    });
    
    this.healthText = this.add.text(16, 45, 'Health: 100', {
      fontSize: '16px',
      fill: '#ff0000',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 75, 'Controls:', {
      fontSize: '14px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 95, 'WASD: Move', {
      fontSize: '12px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 115, 'Arrows: Aim', {
      fontSize: '12px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 135, 'SPACE: Shoot', {
      fontSize: '12px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    });
  }

  createObstacles() {
    const obstacles = [];
    
    // Create random obstacles
    for (let i = 0; i < 10; i++) {
      obstacles.push({
        x: 100 + Math.random() * 600,
        y: 100 + Math.random() * 400,
        width: 40 + Math.random() * 60,
        height: 40 + Math.random() * 60
      });
    }
    
    return obstacles;
  }

  update(time, delta) {
    if (this.isGameOver) return;
    
    const localTank = this.tanks[this.gameInstance.playerIndex];
    if (!localTank) return;
    
    // Tank movement
    if (this.wKey.isDown) {
      localTank.velocityY = -3;
    } else if (this.sKey.isDown) {
      localTank.velocityY = 3;
    } else {
      localTank.velocityY = 0;
    }
    
    if (this.aKey.isDown) {
      localTank.velocityX = -3;
    } else if (this.dKey.isDown) {
      localTank.velocityX = 3;
    } else {
      localTank.velocityX = 0;
    }
    
    // Update tank angle based on movement
    if (localTank.velocityX !== 0 || localTank.velocityY !== 0) {
      localTank.angle = Math.atan2(localTank.velocityY, localTank.velocityX);
    }
    
    // Move tank
    const newX = localTank.x + localTank.velocityX;
    const newY = localTank.y + localTank.velocityY;
    
    // Check boundaries
    if (newX > 30 && newX < 770 && newY > 30 && newY < 570) {
      // Check obstacle collision
      let canMove = true;
      for (const obstacle of this.obstacles) {
        if (this.checkRectCollision(
          newX - 15, newY - 15, 30, 30,
          obstacle.x, obstacle.y, obstacle.width, obstacle.height
        )) {
          canMove = false;
          break;
        }
      }
      
      if (canMove) {
        localTank.x = newX;
        localTank.y = newY;
      }
    }
    
    // Turret aiming
    if (this.cursors.left.isDown) {
      localTank.turretAngle -= 0.05;
    } else if (this.cursors.right.isDown) {
      localTank.turretAngle += 0.05;
    } else if (this.cursors.up.isDown) {
      localTank.turretAngle -= 0.05;
    } else if (this.cursors.down.isDown) {
      localTank.turretAngle += 0.05;
    }
    
    // Shooting
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.shoot(localTank);
    }
    
    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      bullet.x += bullet.velocityX;
      bullet.y += bullet.velocityY;
      bullet.life--;
      
      // Remove off-screen or expired bullets
      if (bullet.x < 0 || bullet.x > 800 || bullet.y < 0 || bullet.y > 600 || bullet.life <= 0) {
        this.bullets.splice(i, 1);
        continue;
      }
      
      // Check obstacle collision
      for (const obstacle of this.obstacles) {
        if (this.checkPointInRect(bullet.x, bullet.y, obstacle.x, obstacle.y, obstacle.width, obstacle.height)) {
          this.bullets.splice(i, 1);
          break;
        }
      }
    }
    
    // Check bullet collisions with tanks
    this.checkBulletCollisions();
    
    // Send position update to other players
    if (localTank.isLocal) {
      this.gameInstance.socket.emit('game-input', {
        x: localTank.x,
        y: localTank.y,
        angle: localTank.angle,
        turretAngle: localTank.turretAngle
      });
    }
    
    // Update UI
    this.updateUI();
    
    // Render
    this.render();
  }

  shoot(tank) {
    const bullet = {
      x: tank.x + Math.cos(tank.turretAngle) * 25,
      y: tank.y + Math.sin(tank.turretAngle) * 25,
      velocityX: Math.cos(tank.turretAngle) * 8,
      velocityY: Math.sin(tank.turretAngle) * 8,
      life: 100,
      ownerId: tank.id
    };
    
    this.bullets.push(bullet);
  }

  checkBulletCollisions() {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      
      for (const tank of this.tanks) {
        if (tank.id !== bullet.ownerId) {
          if (Phaser.Math.Distance.Between(bullet.x, bullet.y, tank.x, tank.y) < 20) {
            this.bullets.splice(i, 1);
            tank.health -= 25;
            
            if (tank.isLocal) {
              this.health = tank.health;
              if (tank.health <= 0) {
                this.gameOver();
              }
            } else if (tank.health <= 0) {
              // Destroyed enemy tank
              this.score += 100;
            }
            
            break;
          }
        }
      }
    }
  }

  checkRectCollision(x1, y1, w1, h1, x2, y2, w2, h2) {
    return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
  }

  checkPointInRect(px, py, rx, ry, rw, rh) {
    return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
  }

  render() {
    this.graphics.clear();
    
    // Draw obstacles
    this.graphics.fillStyle(0x654321);
    this.obstacles.forEach(obstacle => {
      this.graphics.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    });
    
    // Draw tanks
    this.tanks.forEach(tank => {
      if (tank.health > 0) {
        this.drawTank(tank);
      }
    });
    
    // Draw bullets
    this.graphics.fillStyle(0xffff00);
    this.bullets.forEach(bullet => {
      this.graphics.fillCircle(bullet.x, bullet.y, 3);
    });
  }

  drawTank(tank) {
    // Tank body
    this.graphics.save();
    this.graphics.translateCanvas(tank.x, tank.y);
    this.graphics.rotateCanvas(tank.angle);
    
    this.graphics.fillStyle(tank.color);
    this.graphics.fillRect(-15, -12, 30, 24);
    
    // Tracks
    this.graphics.fillStyle(0x333333);
    this.graphics.fillRect(-15, -15, 30, 5);
    this.graphics.fillRect(-15, 10, 30, 5);
    
    this.graphics.restore();
    
    // Turret
    this.graphics.save();
    this.graphics.translateCanvas(tank.x, tank.y);
    this.graphics.rotateCanvas(tank.turretAngle);
    
    this.graphics.fillStyle(tank.color);
    this.graphics.fillCircle(0, 0, 10);
    this.graphics.fillRect(0, -3, 20, 6);
    
    this.graphics.restore();
    
    // Health bar
    const barWidth = 30;
    const healthPercent = tank.health / 100;
    this.graphics.fillStyle(0xff0000);
    this.graphics.fillRect(tank.x - barWidth / 2, tank.y - 25, barWidth, 4);
    this.graphics.fillStyle(0x00ff00);
    this.graphics.fillRect(tank.x - barWidth / 2, tank.y - 25, barWidth * healthPercent, 4);
    
    // Name
    if (!this.nameTexts) this.nameTexts = new Map();
    if (!this.nameTexts.has(tank.id)) {
      const nameText = this.add.text(0, 0, tank.name, {
        fontSize: '10px',
        fill: '#ffffff',
        fontFamily: 'monospace'
      }).setOrigin(0.5);
      this.nameTexts.set(tank.id, nameText);
    }
    const nameText = this.nameTexts.get(tank.id);
    nameText.setPosition(tank.x, tank.y - 35);
  }

  updateUI() {
    const localTank = this.tanks[this.gameInstance.playerIndex];
    if (localTank) {
      this.scoreText.setText('Score: ' + this.score);
      this.healthText.setText('Health: ' + Math.max(0, localTank.health));
    }
  }

  gameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    
    this.add.text(400, 300, 'DESTROYED!', {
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
      gameType: 'tank-battle',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('tank-battle', this.score);
  }

  handleRemoteInput(data) {
    // Update remote player tank
    const remoteTank = this.tanks.find(t => t.id === data.playerId);
    if (remoteTank && !remoteTank.isLocal) {
      remoteTank.x = data.input.x;
      remoteTank.y = data.input.y;
      remoteTank.angle = data.input.angle;
      remoteTank.turretAngle = data.input.turretAngle;
    }
  }
}
