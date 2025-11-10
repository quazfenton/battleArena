// backend/models/GameState.js
class GameState {
  constructor(width = 800, height = 600) {
    this.width = width;
    this.height = height;
    this.bots = [];
    this.obstacles = [];
    this.projectiles = [];
    this.powerUps = [];
    this.tick = 0;
    this.winner = null;
    this.endTime = null;
  }

  addBot(bot, x, y, orientation = 0) {
    const botState = {
      id: bot.id,
      name: bot.name,
      x: x,
      y: y,
      orientation: orientation,
      health: 100,
      energy: 100,
      score: 0,
      lastAction: null,
      botObject: bot
    };
    this.bots.push(botState);
    return botState;
  }

  removeBot(botId) {
    this.bots = this.bots.filter(bot => bot.id !== botId);
  }

  updateBotPosition(botId, x, y) {
    const bot = this.bots.find(b => b.id === botId);
    if (bot) {
      bot.x = x;
      bot.y = y;
    }
  }

  updateBotHealth(botId, health) {
    const bot = this.bots.find(b => b.id === botId);
    if (bot) {
      bot.health = health;
    }
  }

  toSerializable() {
    // Return a version of the game state safe for transmission over the network
    return {
      width: this.width,
      height: this.height,
      bots: this.bots.map(bot => ({
        id: bot.id,
        name: bot.name,
        x: bot.x,
        y: bot.y,
        orientation: bot.orientation,
        health: bot.health,
        energy: bot.energy,
        score: bot.score
      })),
      obstacles: this.obstacles,
      projectiles: this.projectiles,
      powerUps: this.powerUps,
      tick: this.tick,
      winner: this.winner
    };
  }
}

module.exports = GameState;