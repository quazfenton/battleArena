class RacingGame {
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
      backgroundColor: '#808080',
      scene: new RacingScene(this)
    };

    this.game = new Phaser.Game(config);
  }

  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}

class RacingScene extends Phaser.Scene {
  constructor(gameInstance) {
    super({ key: 'Racing' });
    this.gameInstance = gameInstance;
  }

  create() {
    this.score = 0;
    this.distance = 0;
    this.speed = 0;
    this.maxSpeed = 200;
    this.acceleration = 0.5;
    this.deceleration = 0.3;
    this.isGameOver = false;
    
    // Player car
    this.playerX = 400;
    this.playerLane = 1; // 0 = left, 1 = center, 2 = right
    this.laneWidth = 100;
    this.laneChangeSpeed = 5;
    
    // Track
    this.roadWidth = 400;
    this.roadY = 0;
    this.roadSegments = [];
    
    // Other cars
    this.otherCars = [];
    this.carSpawnTimer = 0;
    this.carSpawnDelay = 2000;
    
    // Graphics
    this.graphics = this.add.graphics();
    
    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.aKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.dKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    
    // UI
    this.scoreText = this.add.text(16, 16, 'Distance: 0m', {
      fontSize: '20px',
      fill: '#ffff00',
      fontFamily: 'monospace'
    });
    
    this.speedText = this.add.text(16, 45, 'Speed: 0 km/h', {
      fontSize: '16px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 75, 'Controls:', {
      fontSize: '14px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 95, '↑ Accelerate', {
      fontSize: '12px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 115, '↓ Brake', {
      fontSize: '12px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    });
    
    this.add.text(16, 135, '← → Change Lane', {
      fontSize: '12px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    });
    
    // Initialize road segments
    for (let i = 0; i < 20; i++) {
      this.roadSegments.push({ y: i * 30, color: i % 2 === 0 });
    }
  }

  update(time, delta) {
    if (this.isGameOver) return;
    
    // Acceleration
    if (this.cursors.up.isDown) {
      this.speed = Math.min(this.speed + this.acceleration, this.maxSpeed);
    } else if (this.cursors.down.isDown) {
      this.speed = Math.max(this.speed - this.deceleration * 2, 0);
    } else {
      this.speed = Math.max(this.speed - this.deceleration * 0.5, 0);
    }
    
    // Lane changing
    const targetX = 300 + this.playerLane * this.laneWidth;
    if (this.cursors.left.isDown || this.aKey.isDown) {
      if (this.playerLane > 0 && Math.abs(this.playerX - targetX) < 5) {
        this.playerLane--;
      }
    } else if (this.cursors.right.isDown || this.dKey.isDown) {
      if (this.playerLane < 2 && Math.abs(this.playerX - targetX) < 5) {
        this.playerLane++;
      }
    }
    
    // Smooth lane transition
    const newTargetX = 300 + this.playerLane * this.laneWidth;
    if (this.playerX < newTargetX) {
      this.playerX = Math.min(this.playerX + this.laneChangeSpeed, newTargetX);
    } else if (this.playerX > newTargetX) {
      this.playerX = Math.max(this.playerX - this.laneChangeSpeed, newTargetX);
    }
    
    // Update distance
    this.distance += this.speed * delta / 1000;
    this.score = Math.floor(this.distance);
    
    // Move road
    this.roadY += this.speed * delta / 100;
    if (this.roadY > 30) {
      this.roadY -= 30;
    }
    
    // Spawn cars
    this.carSpawnTimer += delta;
    if (this.carSpawnTimer > this.carSpawnDelay) {
      this.spawnCar();
      this.carSpawnTimer = 0;
      // Increase difficulty
      this.carSpawnDelay = Math.max(1000, this.carSpawnDelay - 10);
    }
    
    // Update other cars
    for (let i = this.otherCars.length - 1; i >= 0; i--) {
      const car = this.otherCars[i];
      car.y += (this.speed - car.speed) * delta / 100;
      
      // Remove off-screen cars
      if (car.y > 700 || car.y < -100) {
        this.otherCars.splice(i, 1);
        if (car.y > 700) {
          this.score += 10; // Bonus for passing car
        }
      }
    }
    
    // Check collisions
    this.checkCollisions();
    
    // Update UI
    this.updateUI();
    
    // Render
    this.render();
  }

  spawnCar() {
    const lane = Math.floor(Math.random() * 3);
    const x = 300 + lane * this.laneWidth;
    const speed = 50 + Math.random() * 100;
    
    this.otherCars.push({
      x: x,
      y: -50,
      lane: lane,
      speed: speed,
      color: Math.random() * 0xffffff
    });
  }

  checkCollisions() {
    const playerCarHeight = 50;
    const playerCarWidth = 40;
    const playerY = 450;
    
    for (const car of this.otherCars) {
      const carHeight = 50;
      const carWidth = 40;
      
      // Check if cars overlap
      if (Math.abs(this.playerX - car.x) < (playerCarWidth + carWidth) / 2 &&
          Math.abs(playerY - car.y) < (playerCarHeight + carHeight) / 2) {
        this.crash();
      }
    }
  }

  crash() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    
    this.add.text(400, 300, 'CRASH!', {
      fontSize: '64px',
      fill: '#ff0000',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.add.text(400, 370, 'Final Distance: ' + this.score + 'm', {
      fontSize: '24px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.gameInstance.socket.emit('game-over', {
      gameType: 'racing',
      playerName: this.gameInstance.playerName,
      score: this.score
    });

    window.arcadeApp.submitScore('racing', this.score);
  }

  render() {
    this.graphics.clear();
    
    // Draw road
    this.graphics.fillStyle(0x505050);
    this.graphics.fillRect(200, 0, this.roadWidth, 600);
    
    // Draw road stripes
    this.graphics.fillStyle(0xffffff);
    for (let i = 0; i < this.roadSegments.length; i++) {
      const segment = this.roadSegments[i];
      const y = (segment.y + this.roadY) % 600;
      
      if (segment.color) {
        // Center line
        this.graphics.fillRect(398, y - 15, 4, 30);
        
        // Side lines
        this.graphics.fillRect(298, y - 15, 4, 30);
        this.graphics.fillRect(498, y - 15, 4, 30);
      }
    }
    
    // Draw player car
    const playerY = 450;
    this.drawCar(this.playerX, playerY, 0x00ff00, true);
    
    // Draw other cars
    this.otherCars.forEach(car => {
      this.drawCar(car.x, car.y, car.color, false);
    });
  }

  drawCar(x, y, color, isPlayer) {
    const width = 40;
    const height = 50;
    
    // Car body
    this.graphics.fillStyle(color);
    this.graphics.fillRect(x - width / 2, y - height / 2, width, height);
    
    // Windows
    this.graphics.fillStyle(0x88ccff);
    this.graphics.fillRect(x - width / 2 + 5, y - height / 2 + 5, width - 10, 15);
    
    // Wheels
    this.graphics.fillStyle(0x000000);
    this.graphics.fillRect(x - width / 2 - 3, y - height / 2 + 5, 6, 12);
    this.graphics.fillRect(x + width / 2 - 3, y - height / 2 + 5, 6, 12);
    this.graphics.fillRect(x - width / 2 - 3, y + height / 2 - 17, 6, 12);
    this.graphics.fillRect(x + width / 2 - 3, y + height / 2 - 17, 6, 12);
    
    // Headlights (player car only)
    if (isPlayer) {
      this.graphics.fillStyle(0xffff00);
      this.graphics.fillCircle(x - 10, y - height / 2, 3);
      this.graphics.fillCircle(x + 10, y - height / 2, 3);
    }
  }

  updateUI() {
    this.scoreText.setText('Distance: ' + this.score + 'm');
    this.speedText.setText('Speed: ' + Math.floor(this.speed) + ' km/h');
  }

  handleRemoteInput(data) {
    // Could add multiplayer racing
  }
}
