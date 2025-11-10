// backend/models/Bot.js
const botRepository = require('../repositories/BotRepository');

class Bot {
  constructor(data) {
    this.id = data.id;
    this.user_id = data.user_id;
    this.name = data.name;
    this.code = data.code;
    this.language = data.language || 'javascript';
    this.description = data.description;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
    this.last_run = data.last_run;
    this.wins = data.wins || 0;
    this.losses = data.losses || 0;
    this.draws = data.draws || 0;
  }

  // Create a new bot
  static async create(botData) {
    const { user_id, name, code, language, description } = botData;
    
    // Validate code syntax
    try {
      // Try to create a function to validate JS syntax
      // In a production environment, we'd use a more comprehensive validation
      new Function(code);
    } catch (e) {
      throw new Error('Invalid JavaScript syntax in bot code');
    }
    
    const botRecord = await botRepository.create({
      user_id,
      name,
      code,
      language,
      description
    });
    
    return new Bot(botRecord);
  }

  // Find bot by ID
  static async findById(id) {
    const botRecord = await botRepository.findById(id);
    return botRecord ? new Bot(botRecord) : null;
  }

  // Find bots by user ID
  static async findByUser(userId) {
    const botRecords = await botRepository.findByUserId(userId);
    return botRecords.map(record => new Bot(record));
  }

  // Update bot
  async update(updates) {
    const botRecord = await botRepository.update(this.id, updates);
    if (botRecord) {
      Object.assign(this, botRecord);
    }
    return this;
  }

  // Delete bot
  async delete() {
    const botRecord = await botRepository.delete(this.id);
    return botRecord ? new Bot(botRecord) : null;
  }

  // Get bot's match history
  async getMatchHistory(limit = 10) {
    // This would require a new repository method or a custom query
    // For now, placeholder implementation
    console.warn('getMatchHistory method needs implementation with repository pattern');
    return [];
  }

  // Update bot stats after a match
  async updateStats(outcome) {
    const botRecord = await botRepository.updateStats(this.id, outcome);
    if (botRecord) {
      Object.assign(this, botRecord);
    }
    return this;
  }

  // Validate bot code syntax
  static validateCode(code) {
    try {
      new Function(code);
      return { valid: true };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }
}

module.exports = Bot;